import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { SavedJob } from "@/models/SavedJob";
import { Job } from "@/models/Job";
import mongoose from "mongoose";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const saved = await SavedJob.find({ userId: session.sub })
    .populate({
      path: "jobId",
      match: { status: "published" },
      populate: { path: "companyId", select: "name" },
    })
    .sort({ createdAt: -1 })
    .lean();

  const jobs = saved
    .map((s) => s.jobId)
    .filter((j): j is NonNullable<typeof j> => !!j);

  return jsonOk({ jobs });
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { jobId } = await req.json();
  if (!jobId || !mongoose.isValidObjectId(jobId)) {
    return jsonError("Invalid jobId");
  }

  await connectDB();
  const job = await Job.findOne({ _id: jobId, status: "published" });
  if (!job) {
    return jsonError("Job not found", 404);
  }

  await SavedJob.updateOne(
    { userId: session.sub, jobId },
    { $setOnInsert: { userId: session.sub, jobId } },
    { upsert: true }
  );

  return jsonOk({ ok: true });
}
