import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Job } from "@/models/Job";
import { Category } from "@/models/Category";
import mongoose from "mongoose";
import type { JobModerationStatus } from "@/types";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const job = await Job.findOne({ _id: id, recruiterId: session.sub }).lean();
  if (!job) {
    return jsonError("Not found", 404);
  }
  return jsonOk({ job });
}

export async function PUT(req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  const body = await req.json();
  const {
    title,
    descriptionHtml,
    salaryMin,
    salaryMax,
    location,
    requiredSkills,
    experienceMinYears,
    status,
    categoryId,
  } = body as Record<string, unknown>;

  await connectDB();
  const existing = await Job.findOne({ _id: id, recruiterId: session.sub });
  if (!existing) {
    return jsonError("Not found", 404);
  }

  const updates: Record<string, unknown> = {};
  if (title !== undefined) updates.title = String(title).trim();
  if (descriptionHtml !== undefined) {
    updates.descriptionHtml = String(descriptionHtml);
  }
  if (location !== undefined) updates.location = String(location).trim();
  if (requiredSkills !== undefined) {
    updates.requiredSkills = Array.isArray(requiredSkills)
      ? requiredSkills.map(String)
      : [];
  }
  if (experienceMinYears !== undefined) {
    updates.experienceMinYears = Number(experienceMinYears) || 0;
  }
  if (salaryMin !== undefined || salaryMax !== undefined) {
    const smin = Number(salaryMin ?? existing.salaryMin);
    const smax = Number(salaryMax ?? existing.salaryMax);
    if (Number.isNaN(smin) || Number.isNaN(smax) || smax < smin) {
      return jsonError("Invalid salary range");
    }
    updates.salaryMin = smin;
    updates.salaryMax = smax;
  }

  if (status !== undefined) {
    const s = String(status) as JobModerationStatus;
    const allowed: JobModerationStatus[] = [
      "draft",
      "pending_review",
      "closed",
    ];
    if (!allowed.includes(s)) {
      return jsonError("Invalid status for recruiter update");
    }
    updates.status = s;
    if (s === "pending_review") {
      updates.moderationNote = "";
    }
  }

  if (categoryId !== undefined) {
    if (categoryId === null || categoryId === "") {
      updates.categoryId = null;
    } else if (!mongoose.isValidObjectId(String(categoryId))) {
      return jsonError("Invalid category");
    } else {
      const cat = await Category.findById(categoryId).select("_id").lean();
      if (!cat) {
        return jsonError("Category not found", 400);
      }
      updates.categoryId = cat._id;
    }
  }

  const job = await Job.findOneAndUpdate(
    { _id: id, recruiterId: session.sub },
    { $set: updates },
    { new: true }
  ).lean();

  return jsonOk({ job });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const existing = await Job.findOne({ _id: id, recruiterId: session.sub });
  if (!existing) {
    return jsonError("Not found", 404);
  }

  if (!["draft", "rejected"].includes(existing.status)) {
    return jsonError("Only draft or rejected jobs can be deleted", 400);
  }

  await Job.deleteOne({ _id: id, recruiterId: session.sub });
  return jsonOk({ ok: true });
}
