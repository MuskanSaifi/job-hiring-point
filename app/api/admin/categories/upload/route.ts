import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { uploadImageBuffer } from "@/lib/cloudinary";

/** Admin: multipart upload for category icon or banner (Cloudinary image). */
export async function POST(req: Request) {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const form = await req.formData();
  const file = form.get("file");
  const assetType = String(form.get("assetType") || "icon");

  if (!file || !(file instanceof File)) {
    return jsonError("file is required");
  }

  if (!["icon", "image"].includes(assetType)) {
    return jsonError("assetType must be icon or image");
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > 5 * 1024 * 1024) {
    return jsonError("File too large (max 5MB)", 400);
  }

  try {
    const folder =
      assetType === "image"
        ? "jobportal/categories/banners"
        : "jobportal/categories/icons";
    const uploaded = await uploadImageBuffer(buf, folder);
    return jsonOk({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      assetType,
    });
  } catch (e) {
    console.error(e);
    return jsonError(
      e instanceof Error ? e.message : "Upload failed",
      500
    );
  }
}
