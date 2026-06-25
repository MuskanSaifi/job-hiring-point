import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  const body = await req.json();
  const { action, moderationNote } = body as {
    action?: "approve" | "reject" | "close";
    moderationNote?: string;
  };

  await connectDB();
  const job = await Job.findById(id);
  if (!job) {
    return jsonError("Not found", 404);
  }

  if (action === "approve") {
    job.status = "published";
    job.publishedAt = new Date();
    job.moderationNote = "";
  } else if (action === "reject") {
    job.status = "rejected";
    job.moderationNote = moderationNote ?? "Rejected by admin";
  } else if (action === "close") {
    job.status = "closed";
  } else {
    return jsonError("Invalid action");
  }

  await job.save();
  return jsonOk({ job: job.toObject() });
}
