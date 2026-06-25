import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { User } from "@/models/User";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";

export async function GET() {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  await connectDB();
  const [users, jobs, applications, byRole] = await Promise.all([
    User.countDocuments(),
    Job.countDocuments(),
    Application.countDocuments(),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
  ]);

  const publishedJobs = await Job.countDocuments({ status: "published" });

  return jsonOk({
    totalUsers: users,
    totalJobs: jobs,
    publishedJobs,
    totalApplications: applications,
    usersByRole: Object.fromEntries(byRole.map((b) => [b._id, b.count])),
  });
}
