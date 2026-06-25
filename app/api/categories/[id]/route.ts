import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Category } from "@/models/Category";
import { Job } from "@/models/Job";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import mongoose from "mongoose";
import { slugify } from "@/lib/slug";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  const body = await req.json();
  const {
    name,
    slug: slugInput,
    icon,
    image,
    iconPublicId,
    imagePublicId,
    isFeatured,
    jobCount,
  } = body as Record<string, unknown>;

  await connectDB();
  const existing = await Category.findById(id);
  if (!existing) {
    return jsonError("Not found", 404);
  }

  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = String(name).trim();
  if (slugInput !== undefined) {
    const s = slugify(String(slugInput));
    if (!s) return jsonError("Invalid slug");
    updates.slug = s;
  }
  if (icon !== undefined) {
    if (existing.iconPublicId && icon !== existing.icon) {
      await deleteCloudinaryAsset(existing.iconPublicId, "image");
    }
    updates.icon = String(icon);
  }
  if (image !== undefined) {
    if (existing.imagePublicId && image !== existing.image) {
      await deleteCloudinaryAsset(existing.imagePublicId, "image");
    }
    updates.image = String(image);
  }
  if (iconPublicId !== undefined) {
    updates.iconPublicId = String(iconPublicId);
  }
  if (imagePublicId !== undefined) {
    updates.imagePublicId = String(imagePublicId);
  }
  if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured);
  if (jobCount !== undefined) updates.jobCount = Number(jobCount) || 0;

  try {
    const cat = await Category.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
    return jsonOk({ category: cat });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      return jsonError("Slug already exists", 409);
    }
    throw e;
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const existing = await Category.findById(id);
  if (!existing) {
    return jsonError("Not found", 404);
  }

  if (existing.iconPublicId) {
    await deleteCloudinaryAsset(existing.iconPublicId, "image");
  }
  if (existing.imagePublicId) {
    await deleteCloudinaryAsset(existing.imagePublicId, "image");
  }

  await Job.updateMany({ categoryId: id }, { $unset: { categoryId: "" } });

  await Category.deleteOne({ _id: id });
  return jsonOk({ ok: true });
}
