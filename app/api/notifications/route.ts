import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { Notification } from "@/models/Notification";
import { jsonList, buildPaginationMeta } from "@/lib/api-response";
import { paginationQuerySchema } from "@/lib/validation/request";

export async function GET(req: Request) {
  const { session, error } = await requireAuth([
    "job_seeker",
    "recruiter",
    "admin",
  ]);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const parsed = paginationQuerySchema.safeParse({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });
  if (!parsed.success) {
    return jsonError("Invalid pagination", 400);
  }
  const { page, limit } = parsed.data;
  const skip = (page - 1) * limit;

  await connectDB();
  const filter = { userId: session.sub };

  const [items, total] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filter),
  ]);

  return jsonList(
    { notifications: items, total, page, limit },
    { pagination: buildPaginationMeta(page, limit, total) }
  );
}
