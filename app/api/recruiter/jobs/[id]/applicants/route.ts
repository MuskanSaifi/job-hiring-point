import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const job = await Job.findOne({ _id: id, recruiterId: session.sub });
  if (!job) {
    return jsonError("Not found", 404);
  }

  const applications = await Application.find({ jobId: id })
    .populate("seekerId", "name email")
    .sort({ createdAt: -1 })
    .lean();

  const seekerIds = applications.map((a) => a.seekerId).filter(Boolean);
  const profiles = await JobSeekerProfile.find({
    userId: { $in: seekerIds },
  }).lean();
  const profileMap = new Map(profiles.map((p) => [String(p.userId), p]));

  const enriched = applications.map((a) => {
    const sid =
      typeof a.seekerId === "object" && a.seekerId && "_id" in a.seekerId
        ? String((a.seekerId as { _id: unknown })._id)
        : String(a.seekerId);
    const profile = profileMap.get(sid);
    return {
      ...a,
      profile: profile
        ? {
            headline: profile.headline,
            skills: profile.skills,
            experienceYears: profile.experienceYears,
            location: profile.location,
            resumeFilename: profile.resumeFilename,
          }
        : null,
    };
  });

  return jsonOk({ applications: enriched });
}
