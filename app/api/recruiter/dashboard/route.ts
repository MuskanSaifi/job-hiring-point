import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";

export async function GET() {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  await connectDB();
  const jobs = await Job.find({ recruiterId: session.sub }).lean();
  const jobIds = jobs.map((j) => j._id);

  const byStatus = await Application.aggregate([
    { $match: { jobId: { $in: jobIds } } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const applicationsCount = await Application.countDocuments({
    jobId: { $in: jobIds },
  });

  const viewsSum = jobs.reduce((acc, j) => acc + (j.views || 0), 0);

  return jsonOk({
    jobCount: jobs.length,
    publishedJobs: jobs.filter((j) => j.status === "published").length,
    pendingJobs: jobs.filter((j) => j.status === "pending_review").length,
    applicationsCount,
    totalViews: viewsSum,
    applicationsByStatus: Object.fromEntries(
      byStatus.map((b) => [b._id, b.count])
    ),
  });
}
