import mongoose from "mongoose";
import { Application } from "@/models/Application";
import { ChatMessage } from "@/models/ChatMessage";
import { Job } from "@/models/Job";
import type { UserRole } from "@/types";

export type ChatThreadItem = {
  jobId: string;
  jobTitle: string;
  peerUserId: string;
  peerName: string;
  lastMessage: {
    _id: string;
    body: string;
    fromUserId: string;
    createdAt: string;
  } | null;
  unreadCount: number;
  updatedAt: string;
};

type MessageStats = {
  lastMessage: ChatThreadItem["lastMessage"];
  unreadCount: number;
};

async function threadMessageStats(
  userId: string,
  peerUserId: string,
  jobId: string
): Promise<MessageStats> {
  const userObjId = new mongoose.Types.ObjectId(userId);
  const peerObjId = new mongoose.Types.ObjectId(peerUserId);
  const jobObjId = new mongoose.Types.ObjectId(jobId);

  const threadFilter = {
    jobId: jobObjId,
    $or: [
      { fromUserId: userObjId, toUserId: peerObjId },
      { fromUserId: peerObjId, toUserId: userObjId },
    ],
  };

  const [lastRaw, unreadCount] = await Promise.all([
    ChatMessage.findOne(threadFilter).sort({ createdAt: -1 }).lean(),
    ChatMessage.countDocuments({
      ...threadFilter,
      toUserId: userObjId,
      readAt: { $exists: false },
    }),
  ]);

  const lastMessage = lastRaw
    ? {
        _id: lastRaw._id.toString(),
        body: lastRaw.body,
        fromUserId: lastRaw.fromUserId.toString(),
        createdAt: new Date(lastRaw.createdAt).toISOString(),
      }
    : null;

  return { lastMessage, unreadCount };
}

export async function listChatThreadsForUser(
  userId: string,
  role: UserRole
): Promise<ChatThreadItem[]> {
  const threads: ChatThreadItem[] = [];

  if (role === "job_seeker") {
    const apps = await Application.find({ seekerId: userId })
      .populate({
        path: "jobId",
        select: "title recruiterId",
        populate: { path: "recruiterId", select: "name" },
      })
      .sort({ updatedAt: -1 })
      .lean();

    for (const app of apps) {
      const job = app.jobId as {
        _id: mongoose.Types.ObjectId;
        title?: string;
        recruiterId?: { _id: mongoose.Types.ObjectId; name?: string };
      } | null;
      if (!job?.recruiterId) continue;

      const jobId = job._id.toString();
      const peerUserId = job.recruiterId._id.toString();
      const stats = await threadMessageStats(userId, peerUserId, jobId);
      const updatedAt =
        stats.lastMessage?.createdAt ??
        new Date(app.updatedAt).toISOString();

      threads.push({
        jobId,
        jobTitle: job.title ?? "Job",
        peerUserId,
        peerName: job.recruiterId.name ?? "Recruiter",
        lastMessage: stats.lastMessage,
        unreadCount: stats.unreadCount,
        updatedAt,
      });
    }
  } else if (role === "recruiter") {
    const jobs = await Job.find({ recruiterId: userId })
      .select("_id title")
      .lean();
    const jobMap = new Map(
      jobs.map((j) => [j._id.toString(), j.title ?? "Job"])
    );
    const jobIds = jobs.map((j) => j._id);

    if (jobIds.length === 0) return [];

    const apps = await Application.find({ jobId: { $in: jobIds } })
      .populate("seekerId", "name")
      .sort({ updatedAt: -1 })
      .lean();

    for (const app of apps) {
      const jobId = app.jobId.toString();
      const seeker = app.seekerId as {
        _id: mongoose.Types.ObjectId;
        name?: string;
      } | null;
      if (!seeker) continue;

      const peerUserId = seeker._id.toString();
      const stats = await threadMessageStats(userId, peerUserId, jobId);
      const updatedAt =
        stats.lastMessage?.createdAt ??
        new Date(app.updatedAt).toISOString();

      threads.push({
        jobId,
        jobTitle: jobMap.get(jobId) ?? "Job",
        peerUserId,
        peerName: seeker.name ?? "Candidate",
        lastMessage: stats.lastMessage,
        unreadCount: stats.unreadCount,
        updatedAt,
      });
    }
  }

  threads.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  return threads;
}

export async function countUnreadChatMessages(userId: string): Promise<number> {
  return ChatMessage.countDocuments({
    toUserId: userId,
    readAt: { $exists: false },
  });
}

export async function markChatThreadRead(input: {
  userId: string;
  role: UserRole;
  jobId: string;
  peerUserId: string;
}): Promise<number> {
  const userObjId = new mongoose.Types.ObjectId(input.userId);
  const peerObjId = new mongoose.Types.ObjectId(input.peerUserId);
  const jobObjId = new mongoose.Types.ObjectId(input.jobId);

  const result = await ChatMessage.updateMany(
    {
      jobId: jobObjId,
      fromUserId: peerObjId,
      toUserId: userObjId,
      readAt: { $exists: false },
    },
    { $set: { readAt: new Date() } }
  );

  return result.modifiedCount;
}
