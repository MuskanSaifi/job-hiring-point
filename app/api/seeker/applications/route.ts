import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { Application } from "@/models/Application";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const apps = await Application.find({ seekerId: session.sub })
    .populate({
      path: "jobId",
      select: "title location salaryMin salaryMax status companyId recruiterId",
      populate: { path: "companyId", select: "name" },
    })
    .sort({ createdAt: -1 })
    .lean();

  return jsonOk({ applications: apps });
}
