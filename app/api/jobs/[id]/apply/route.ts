import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { createNotification } from "@/services/notifications.service";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid job");
  }

  await connectDB();
  const job = await Job.findById(id).select("title employerId status").lean();
  if (!job || job.status !== "published") {
    return jsonError("Job not available", 404);
  }

  const profile = await JobSeekerProfile.findOne({ userId: session.sub });
  if (!profile?.resumeUrl) {
    return jsonError("Please upload a resume before applying", 400);
  }

  try {
    await Application.create({
      jobId: id,
      seekerId: session.sub,
      status: "applied",
    });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      return jsonError("You have already applied to this job", 409);
    }
    throw e;
  }

  await createNotification({
    userId: job.employerId.toString(),
    type: "application_received",
    message: `New application for "${job.title}"`,
    meta: { jobId: id, seekerId: session.sub },
  });

  return jsonOk({ ok: true });
}
