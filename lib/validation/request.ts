import { z } from "zod";
import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api-helpers";
import { otpDigitPattern, otpValidationMessage } from "@/lib/otp-config";
import { normalizePhone } from "@/lib/phone";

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

export const userNameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name is too long");

export const otpSendSchema = z.discriminatedUnion("purpose", [
  z.object({
    purpose: z.literal("register"),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().optional(),
    companyWebsite: z.string().trim().max(500).optional(),
    name: userNameSchema,
    role: z.enum(["job_seeker", "recruiter"]),
    acceptedTerms: z.literal(true, { message: "You must accept the Terms and Privacy Policy" }),
  }),
  z.object({
    purpose: z.literal("login"),
    identifier: z.string().trim().min(1, "Enter email or mobile number"),
  }),
]);

export const otpVerifySchema = z.object({
  identifier: z.preprocess(
    (val) => (typeof val === "string" ? val.trim() : String(val ?? "")),
    z.string().min(1, "Email or mobile number is required")
  ),
  otp: z.preprocess(
    (val) => (typeof val === "string" ? val : String(val ?? "")).replace(/\D/g, ""),
    z.string().regex(otpDigitPattern(), otpValidationMessage())
  ),
  purpose: z.enum(["register", "login"]),
  expectedRole: z.enum(["job_seeker", "recruiter"]).optional(),
});

export const roleSwitchSchema = z.object({
  newRole: z.enum(["job_seeker", "recruiter"]),
});

const educationEntrySchema = z.object({
  degree: z.string().trim(),
  institution: z.string().trim(),
  year: z.coerce.number().int().min(1950).max(2100).optional(),
});

const jobPreferencesUpdateSchema = z
  .object({
    preferredJobTypes: z
      .array(z.enum(["full_time", "part_time", "contract", "internship", "remote"]))
      .max(5)
      .optional(),
    preferredWorkModes: z.array(z.enum(["onsite", "hybrid", "remote"])).max(3).optional(),
    preferredLocations: z.array(z.string().trim().max(100)).max(12).optional(),
    preferredIndustries: z.array(z.string().trim().max(80)).max(10).optional(),
    preferredRoles: z.array(z.string().trim().max(100)).max(8).optional(),
    expectedSalaryMin: z.union([z.coerce.number().nonnegative(), z.null()]).optional(),
    expectedSalaryMax: z.union([z.coerce.number().nonnegative(), z.null()]).optional(),
    openToRelocate: z.boolean().optional(),
    noticePeriod: z
      .enum(["immediate", "15_days", "30_days", "60_days", "90_days", "serving_notice", ""])
      .optional(),
    employmentStatus: z.enum(["employed", "unemployed", "student", "freelancer", ""]).optional(),
    shiftPreferences: z.array(z.enum(["day", "night", "flexible"])).max(3).optional(),
  })
  .refine(
    (d) => {
      if (d.expectedSalaryMin == null || d.expectedSalaryMax == null) return true;
      return d.expectedSalaryMax >= d.expectedSalaryMin;
    },
    { message: "expectedSalaryMax must be >= expectedSalaryMin", path: ["expectedSalaryMax"] }
  );

export const seekerProfileUpdateSchema = z
  .object({
    phone: z.string().optional(),
    location: z.string().trim().max(200).optional(),
    addressLine: z.string().trim().max(300).optional(),
    headline: z.string().trim().max(200).optional(),
    skills: z.union([z.array(z.string().trim().max(80)), z.string()]).optional(),
    experienceYears: z.union([z.coerce.number().min(0).max(60), z.null()]).optional(),
    experienceSummary: z.string().trim().max(5000).optional(),
    education: z.array(educationEntrySchema).max(10).optional(),
    jobPreferences: jobPreferencesUpdateSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.phone !== undefined && data.phone.trim()) {
      if (!normalizePhone(data.phone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid 10-digit Indian mobile number",
          path: ["phone"],
        });
      }
    }
    if (data.education?.length) {
      for (const [i, entry] of data.education.entries()) {
        const hasDegree = !!entry.degree.trim();
        const hasInst = !!entry.institution.trim();
        if (hasDegree !== hasInst) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Each education entry needs both degree and institution",
            path: ["education", i],
          });
        }
      }
    }
  });

export const recruiterCompanyUpdateSchema = z.object({
  name: z.string().trim().min(1, "Company name is required").max(200),
  description: z.string().trim().max(5000).optional(),
  website: z.string().trim().max(500).optional(),
  industry: z.string().trim().max(100).optional(),
  companySize: z.string().trim().max(50).optional(),
  logoUrl: z.string().trim().max(2000).optional(),
});

export const chatPostBodySchema = z.object({
  jobId: objectIdString,
  toUserId: objectIdString,
  body: z.string().trim().min(1).max(8000),
});

export const chatMarkReadSchema = z.object({
  jobId: objectIdString,
  peerUserId: objectIdString,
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

export const adminQuickCreateSchema = z
  .object({
    phone: z.string().trim().optional(),
    email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
    password: z.string().trim().min(8).max(128).optional().or(z.literal("")),
    name: userNameSchema,
    role: z.enum(["job_seeker", "recruiter"]),
    location: z.string().trim().max(200).optional(),
    headline: z.string().trim().max(200).optional(),
    skills: z.string().trim().max(500).optional(),
    experienceYears: z.coerce.number().min(0).max(60).optional(),
    companyName: z.string().trim().max(200).optional(),
    companyIndustry: z.string().trim().max(100).optional(),
  })
  .refine((d) => !!(d.phone?.trim() || d.email?.trim()), {
    message: "Mobile number or email is required",
    path: ["phone"],
  });

export const adminBulkCreateSchema = z.object({
  lines: z.string().min(1, "Paste at least one row"),
});

export const bypassSettingsUpdateSchema = z.object({
  enabled: z.boolean().optional(),
  durationHours: z.coerce.number().int().min(1).max(168).optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  bypassOtps: z.string().trim().max(200).optional(),
  phoneRequiredOnRegister: z.boolean().optional(),
  websiteRequiredOnRecruiterRegister: z.boolean().optional(),
  note: z.string().trim().max(500).optional(),
});

export const registrationPolicyUpdateSchema = z
  .object({
    phoneRequiredOnRegister: z.boolean().optional(),
    websiteRequiredOnRecruiterRegister: z.boolean().optional(),
  })
  .refine(
    (data) =>
      typeof data.phoneRequiredOnRegister === "boolean" ||
      typeof data.websiteRequiredOnRecruiterRegister === "boolean",
    { message: "Provide at least one policy setting" }
  );
