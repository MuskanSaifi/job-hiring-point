import { z } from "zod";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-helpers";

export function zodErrorMessage(err: z.ZodError): string {
  return err.issues
    .map((i) => (i.path.length ? `${i.path.join(".")}: ` : "") + i.message)
    .join("; ");
}

export async function parseJsonBody<T>(
  req: Request,
  schema: z.ZodType<T>
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return { ok: false, response: jsonError("Invalid JSON body", 400) };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      response: jsonError(zodErrorMessage(parsed.error), 400),
    };
  }
  return { ok: true, data: parsed.data };
}

export const objectIdString = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid id");

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export const createOrderBodySchema = z.discriminatedUnion("purchaseKind", [
  z.object({
    purchaseKind: z.literal("subscription"),
    planKey: z.enum(["pro", "premium"]),
  }),
  z.object({
    purchaseKind: z.literal("featured_job"),
    jobId: objectIdString,
    featuredDays: z.coerce.number().int().min(7).max(90).optional(),
  }),
]);

export const recruiterJobCreateSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    descriptionHtml: z.string().min(1).max(200_000),
    salaryMin: z.coerce.number().nonnegative(),
    salaryMax: z.coerce.number().nonnegative(),
    location: z.string().trim().min(1).max(200),
    requiredSkills: z.array(z.string().trim().max(80)).max(50).optional(),
    experienceMinYears: z.coerce.number().min(0).max(60).optional(),
    status: z.enum(["draft", "pending_review"]).optional(),
    categoryId: z.union([objectIdString, z.literal(""), z.null()]).optional(),
    jobType: z
      .enum(["full_time", "part_time", "contract", "internship", "remote"])
      .optional(),
  })
  .refine((d) => d.salaryMax >= d.salaryMin, {
    message: "salaryMax must be >= salaryMin",
    path: ["salaryMax"],
  });

export const chatPostBodySchema = z.object({
  jobId: objectIdString,
  toUserId: objectIdString,
  body: z.string().trim().min(1).max(8000),
});

export const notificationsMarkReadSchema = z
  .object({
    ids: z.array(objectIdString).min(1).max(100).optional(),
    markAll: z.boolean().optional(),
  })
  .refine((b) => b.markAll === true || (b.ids && b.ids.length > 0), {
    message: "Provide ids or markAll: true",
  });

export const razorpayVerifyBodySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  paymentId: objectIdString,
});

export const applicationRecruiterUpdateSchema = z
  .object({
    status: z
      .enum([
        "applied",
        "shortlisted",
        "rejected",
        "interview_scheduled",
        "hired",
      ])
      .optional(),
    interviewAt: z.union([z.string(), z.null()]).optional(),
    interviewNotes: z.union([z.string(), z.null()]).optional(),
    recruiterNotes: z.union([z.string(), z.null()]).optional(),
  })
  .refine(
    (d) =>
      d.status !== undefined ||
      d.interviewAt !== undefined ||
      d.interviewNotes !== undefined,
    { message: "At least one field is required" }
  );
