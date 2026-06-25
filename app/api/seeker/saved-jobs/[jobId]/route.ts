import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { SavedJob } from "@/models/SavedJob";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ jobId: string }> };

export async function DELETE(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { jobId } = await ctx.params;
  if (!mongoose.isValidObjectId(jobId)) {
    return jsonError("Invalid jobId");
  }

  await connectDB();
  await SavedJob.deleteOne({ userId: session.sub, jobId });
  return jsonOk({ ok: true });
}
