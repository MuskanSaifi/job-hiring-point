import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Application } from "@/models/Application";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

/** Whether the current seeker has applied to this job (for UI: chat, etc.). */
export async function GET(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid job");
  }

  await connectDB();
  const applied = await Application.exists({ jobId: id, seekerId: session.sub });
  return jsonOk({ applied: !!applied });
}
