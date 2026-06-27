import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Application } from "@/models/Application";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

async function assertRecruiterOwnsApplication(
  recruiterId: string,
  applicationId: string
) {
  const app = await Application.findById(applicationId).populate({
    path: "jobId",
    select: "recruiterId title",
  });
  if (!app?.jobId) return null;
  const job = app.jobId as unknown as {
    recruiterId: mongoose.Types.ObjectId;
    title?: string;
  };
  if (job.recruiterId.toString() !== recruiterId) return null;
  return app;
}

export async function GET(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const app = await assertRecruiterOwnsApplication(session.sub, id);
  if (!app) {
    return jsonError("Not found", 404);
  }

  const profile = await JobSeekerProfile.findOne({
    userId: app.seekerId,
  }).lean();

  return jsonOk({
    application: {
      _id: app._id,
      status: app.status,
      coverLetter: app.coverLetter,
      recruiterNotes: app.recruiterNotes,
      interviewAt: app.interviewAt,
      interviewNotes: app.interviewNotes,
      createdAt: app.createdAt,
    },
    seekerId: app.seekerId.toString(),
    profile,
  });
}
