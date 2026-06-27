import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Application } from "@/models/Application";
import mongoose from "mongoose";
import type { ApplicationStatus } from "@/types";
import { createNotification } from "@/services/notifications.service";
import {
  parseJsonBody,
  applicationRecruiterUpdateSchema,
} from "@/lib/validation/request";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  const parsed = await parseJsonBody(req, applicationRecruiterUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const { status, interviewAt, interviewNotes, recruiterNotes } = parsed.data;

  await connectDB();
  const appDoc = await Application.findById(id).populate({
    path: "jobId",
    select: "recruiterId title",
  });
  if (!appDoc || !appDoc.jobId) {
    return jsonError("Not found", 404);
  }

  const job = appDoc.jobId as unknown as {
    recruiterId: mongoose.Types.ObjectId;
    title?: string;
  };
  if (job.recruiterId.toString() !== session.sub) {
    return jsonError("Forbidden", 403);
  }

  const prevStatus = appDoc.status as ApplicationStatus;
  const updates: Record<string, unknown> = {};
  if (status) updates.status = status;
  if (interviewAt !== undefined) {
    updates.interviewAt = interviewAt ? new Date(interviewAt) : null;
  }
  if (interviewNotes !== undefined) {
    updates.interviewNotes = interviewNotes ?? "";
  }
  if (recruiterNotes !== undefined) {
    updates.recruiterNotes = recruiterNotes ?? "";
  }

  const updated = await Application.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true }
  ).lean();

  if (status && status !== prevStatus) {
    const title = job.title ?? "a job";
    const jobIdForMeta =
      typeof appDoc.jobId === "object" &&
      appDoc.jobId !== null &&
      "_id" in appDoc.jobId
        ? String((appDoc.jobId as { _id: mongoose.Types.ObjectId })._id)
        : String(appDoc.jobId);
    await createNotification({
      userId: appDoc.seekerId.toString(),
      type: "application_status",
      message: `Your application for "${title}" is now: ${status.replace(/_/g, " ")}`,
      meta: {
        applicationId: id,
        jobId: jobIdForMeta,
        status,
      },
    });
  }

  return jsonOk({ application: updated });
}
