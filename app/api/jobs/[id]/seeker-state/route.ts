import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Application } from "@/models/Application";
import { SavedJob } from "@/models/SavedJob";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid job");
  }

  await connectDB();
  const [application, saved] = await Promise.all([
    Application.findOne({ jobId: id, seekerId: session.sub }).lean(),
    SavedJob.exists({ jobId: id, userId: session.sub }),
  ]);

  return jsonOk({
    applied: !!application && application.status !== "withdrawn",
    status: application?.status ?? null,
    applicationId: application?._id?.toString() ?? null,
    saved: !!saved,
  });
}
