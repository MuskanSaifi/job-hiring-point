import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid job");
  }

  await connectDB();
  const job = await Job.findOne({ _id: id, status: "published" }).lean();
  if (!job) {
    return jsonError("Job not found", 404);
  }

  const filter: Record<string, unknown> = {
    status: "published",
    _id: { $ne: job._id },
  };

  const or: Record<string, unknown>[] = [];
  if (job.categoryId) or.push({ categoryId: job.categoryId });
  if (job.requiredSkills?.length) {
    or.push({ requiredSkills: { $in: job.requiredSkills.slice(0, 5) } });
  }
  if (job.location) {
    or.push({ location: new RegExp(job.location.split(",")[0]!, "i") });
  }
  if (or.length) filter.$or = or;

  const similar = await Job.find(filter)
    .populate("companyId", "name")
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(6)
    .select(
      "title location salaryMin salaryMax experienceMinYears jobType companyId requiredSkills createdAt"
    )
    .lean();

  return jsonOk({ jobs: similar });
}
