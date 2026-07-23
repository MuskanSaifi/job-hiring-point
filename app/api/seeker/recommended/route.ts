import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { normalizeJobPreferences } from "@/lib/job-preferences-options";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";

function locationMatch(jobLocation: string, preferred: string[]) {
  const loc = jobLocation.toLowerCase();
  return preferred.some((p) => {
    const needle = p.toLowerCase().replace(/remote.*/i, "remote");
    if (needle.includes("any city")) return true;
    if (needle.includes("remote") && (loc.includes("remote") || loc.includes("wfh"))) return true;
    return loc.includes(needle.split(",")[0].trim()) || needle.includes(loc.split(",")[0].trim());
  });
}

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const profile = await JobSeekerProfile.findOne({ userId: session.sub }).lean();
  const skills = (profile?.skills as string[]) || [];
  const prefs = normalizeJobPreferences(
    profile?.jobPreferences as Parameters<typeof normalizeJobPreferences>[0]
  );

  const applied = await Application.find({ seekerId: session.sub }).select("jobId").lean();
  const appliedIds = applied.map((a) => a.jobId);

  const filter: Record<string, unknown> = {
    status: "published",
    _id: { $nin: appliedIds },
  };

  let jobs = await Job.find(filter)
    .populate("companyId", "name industry")
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(40)
    .lean();

  const normalizedSkills = skills.map((s) => s.toLowerCase().trim());
  const preferredTypes = prefs.preferredJobTypes ?? [];
  const preferredLocations = prefs.preferredLocations ?? [];
  const salaryMin = prefs.expectedSalaryMin;
  const salaryMax = prefs.expectedSalaryMax;

  jobs = jobs
    .map((job) => {
      let score = 0;
      const req = ((job.requiredSkills as string[]) || []).map((s) => s.toLowerCase().trim());
      if (normalizedSkills.length && req.length) {
        const overlap = req.filter((s) =>
          normalizedSkills.some((n) => s.includes(n) || n.includes(s))
        );
        score += req.length ? Math.round((overlap.length / req.length) * 50) : 0;
      }
      if (preferredTypes.length && job.jobType && preferredTypes.includes(String(job.jobType))) {
        score += 15;
      }
      if (
        preferredLocations.length &&
        job.location &&
        locationMatch(String(job.location), preferredLocations)
      ) {
        score += 20;
      }
      if (salaryMin != null && typeof job.salaryMax === "number" && job.salaryMax >= salaryMin) {
        score += 8;
      }
      if (salaryMax != null && typeof job.salaryMin === "number" && job.salaryMin <= salaryMax) {
        score += 7;
      }
      return { job, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((x) => x.job);

  return Response.json({
    jobs: jobs.map((j) => ({
      _id: String(j._id),
      title: j.title,
      location: j.location,
      salaryMin: j.salaryMin,
      salaryMax: j.salaryMax,
      experienceMinYears: j.experienceMinYears ?? 0,
      jobType: j.jobType,
      requiredSkills: (j.requiredSkills as string[]) || [],
      companyId: j.companyId,
    })),
  });
}
