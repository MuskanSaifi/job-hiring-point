import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const profile = await JobSeekerProfile.findOne({ userId: session.sub }).lean();
  const skills = (profile?.skills as string[]) || [];

  const applied = await Application.find({ seekerId: session.sub }).select("jobId").lean();
  const appliedIds = applied.map((a) => a.jobId);

  const filter: Record<string, unknown> = {
    status: "published",
    _id: { $nin: appliedIds },
  };

  let jobs = await Job.find(filter)
    .populate("companyId", "name industry")
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(30)
    .lean();

  if (skills.length > 0) {
    const normalized = skills.map((s) => s.toLowerCase().trim());
    jobs = jobs
      .map((job) => {
        const req = ((job.requiredSkills as string[]) || []).map((s) => s.toLowerCase().trim());
        const overlap = req.filter((s) => normalized.some((n) => s.includes(n) || n.includes(s)));
        const score = req.length ? Math.round((overlap.length / req.length) * 100) : 0;
        return { job, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.job);
  } else {
    jobs = jobs.slice(0, 12);
  }

  return Response.json({
    jobs: jobs.map((j) => ({
      _id: String(j._id),
      title: j.title,
      location: j.location,
      salaryMin: j.salaryMin,
      salaryMax: j.salaryMax,
      experienceMinYears: j.experienceMinYears ?? 0,
      requiredSkills: (j.requiredSkills as string[]) || [],
      companyId: j.companyId,
    })),
  });
}
