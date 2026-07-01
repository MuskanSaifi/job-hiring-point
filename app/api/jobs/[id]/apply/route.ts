import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { canApplyToJobs } from "@/lib/profile-completeness";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import { createNotification } from "@/services/notifications.service";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid job");
  }

  let coverLetter = "";
  try {
    const body = await req.json();
    coverLetter = String(body.coverLetter ?? "").trim().slice(0, 5000);
  } catch {
    /* optional body */
  }

  await connectDB();
  const job = await Job.findById(id).select("title recruiterId status").lean();
  if (!job || job.status !== "published") {
    return jsonError("Job not available", 404);
  }

  let profile = await JobSeekerProfile.findOne({ userId: session.sub });
  if (!profile) {
    profile = await JobSeekerProfile.create({ userId: session.sub });
  }

  const applyCheck = canApplyToJobs(profile);
  if (!applyCheck.allowed) {
    return NextResponse.json(
      {
        error: `Complete your profile (${applyCheck.percent}%) before applying. Minimum 60% required.`,
        profileIncomplete: true,
        percent: applyCheck.percent,
        missing: applyCheck.missing,
        profileUrl: "/seeker/profile",
      },
      { status: 400 }
    );
  }

  try {
    await Application.create({
      jobId: id,
      seekerId: session.sub,
      status: "applied",
      coverLetter: coverLetter || undefined,
    });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      return jsonError("You have already applied to this job", 409);
    }
    throw e;
  }

  await createNotification({
    userId: job.recruiterId.toString(),
    type: "application_received",
    message: `New application for "${job.title}"`,
    meta: { jobId: id, seekerId: session.sub },
  });

  return jsonOk({
    ok: true,
    resumeMissing: !profile?.resumeUrl,
  });
}
