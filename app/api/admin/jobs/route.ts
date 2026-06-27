import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";

export async function GET(req: Request) {
  const { session, error } = await requireAuth(["admin"]);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  await connectDB();
  const filter: Record<string, unknown> = {};
  if (status) {
    filter.status = status;
  }

  const jobs = await Job.find(filter)
    .populate("companyId", "name")
    .populate("recruiterId", "name email")
    .sort({ createdAt: -1 })
    .limit(300)
    .lean();

  return jsonOk({ jobs });
}
