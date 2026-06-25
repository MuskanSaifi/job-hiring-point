import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { computeJobSkillMatch } from "@/services/job-match.service";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid job");
  }

  await connectDB();
  const [job, profile] = await Promise.all([
    Job.findOne({ _id: id, status: "published" })
      .select("requiredSkills title")
      .lean(),
    JobSeekerProfile.findOne({ userId: session.sub })
      .select("skills")
      .lean(),
  ]);

  if (!job) {
    return jsonError("Job not found", 404);
  }

  const required = (job.requiredSkills as string[]) || [];
  const seekerSkills = (profile?.skills as string[]) || [];

  const match = computeJobSkillMatch({
    requiredSkills: required,
    seekerSkills,
  });

  return jsonOk({
    jobId: id,
    title: job.title,
    ...match,
  });
}
