import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["employer"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const job = await Job.findOne({ _id: id, employerId: session.sub });
  if (!job) {
    return jsonError("Not found", 404);
  }

  const applications = await Application.find({ jobId: id })
    .populate("seekerId", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return jsonOk({ applications });
}
