import { Job } from "@/models/Job";
import { Application } from "@/models/Application";
import type { UserRole } from "@/types";
import mongoose from "mongoose";

type JobChatLean = {
  _id: mongoose.Types.ObjectId;
  recruiterId: mongoose.Types.ObjectId;
};

export type ChatAccessResult =
  | { ok: true; job: JobChatLean }
  | { ok: false; status: 403 | 404; message: string };

export async function assertChatThreadAccess(input: {
  jobId: string;
  userId: string;
  role: UserRole;
  peerUserId: string;
}): Promise<ChatAccessResult> {
  if (!mongoose.isValidObjectId(input.jobId)) {
    return { ok: false, status: 404, message: "Invalid job" };
  }
  if (!mongoose.isValidObjectId(input.peerUserId)) {
    return { ok: false, status: 403, message: "Invalid peer" };
  }

  const job = await Job.findById(input.jobId)
    .select("_id recruiterId")
    .lean();
  if (!job) {
    return { ok: false, status: 404, message: "Job not found" };
  }

  const recruiterId = job.recruiterId.toString();
  const isRecruiter = input.role === "recruiter" && recruiterId === input.userId;
  const isSeeker = input.role === "job_seeker";
  const isAdmin = input.role === "admin";

  if (isAdmin) {
    return { ok: true, job: job as JobChatLean };
  }

  if (isRecruiter) {
    const applicant = await Application.exists({
      jobId: input.jobId,
      seekerId: input.peerUserId,
    });
    if (!applicant) {
      return { ok: false, status: 403, message: "Invalid recipient" };
    }
    return { ok: true, job };
  }

  if (isSeeker) {
    if (input.peerUserId !== recruiterId) {
      return { ok: false, status: 403, message: "Invalid recipient" };
    }
    const applied = await Application.exists({
      jobId: input.jobId,
      seekerId: input.userId,
    });
    if (!applied) {
      return { ok: false, status: 403, message: "Forbidden" };
    }
    return { ok: true, job };
  }

  return { ok: false, status: 403, message: "Forbidden" };
}

export function chatThreadRoomId(jobId: string, a: string, b: string) {
  const [x, y] = [a, b].sort();
  return `thread:${jobId}:${x}:${y}`;
}
