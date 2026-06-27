import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Application } from "@/models/Application";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const app = await Application.findOne({ _id: id, seekerId: session.sub });
  if (!app) {
    return jsonError("Not found", 404);
  }
  if (app.status === "hired") {
    return jsonError("Cannot withdraw a hired application", 400);
  }

  app.status = "withdrawn";
  await app.save();

  return jsonOk({ ok: true });
}
