import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";

export async function GET() {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  await connectDB();
  const jobIds = await Job.find({ recruiterId: session.sub }).select("_id title").lean();
  const ids = jobIds.map((j) => j._id);
  const titleByJob = Object.fromEntries(jobIds.map((j) => [String(j._id), j.title]));

  const applications = await Application.find({ jobId: { $in: ids } })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("seekerId", "name email")
    .lean();

  return Response.json({
    candidates: applications.map((a) => {
      const seeker = a.seekerId as { _id?: unknown; name?: string; email?: string } | null;
      return {
        _id: String(a._id),
        status: a.status,
        appliedAt: a.createdAt,
        jobId: String(a.jobId),
        jobTitle: titleByJob[String(a.jobId)] || "Job",
        seeker: seeker
          ? { name: seeker.name || "Candidate", email: seeker.email || "" }
          : { name: "Candidate", email: "" },
      };
    }),
  });
}
