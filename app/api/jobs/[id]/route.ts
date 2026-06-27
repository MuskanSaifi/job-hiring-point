import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Job } from "@/models/Job";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    if (!mongoose.isValidObjectId(id)) {
      return jsonError("Invalid id", 404);
    }

    await connectDB();
    const session = await getSession();

    const job = await Job.findById(id)
      .populate("companyId")
      .populate("recruiterId", "name email")
      .lean();

    if (!job) {
      return jsonError("Not found", 404);
    }

    const recruiterRef = job.recruiterId as unknown;
    const recruiterIdStr =
      recruiterRef &&
      typeof recruiterRef === "object" &&
      "_id" in (recruiterRef as Record<string, unknown>)
        ? String((recruiterRef as { _id: { toString: () => string } })._id)
        : String(recruiterRef ?? "");

    const isOwner =
      session?.role === "recruiter" && session.sub === recruiterIdStr;
    const isAdmin = session?.role === "admin";

    if (job.status !== "published" && !isOwner && !isAdmin) {
      return jsonError("Not found", 404);
    }

    if (job.status === "published" && !isOwner) {
      await Job.updateOne({ _id: id }, { $inc: { views: 1 } });
    }

    return jsonOk({ job });
  } catch (e) {
    console.error(e);
    return jsonError("Server error", 500);
  }
}
