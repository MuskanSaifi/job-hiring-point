import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { uploadImageBuffer } from "@/lib/cloudinary";

export async function POST(req: Request) {
  const { error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const form = await req.formData();
  const file = form.get("file");

  if (!file || !(file instanceof File)) {
    return jsonError("file is required");
  }

  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > 5 * 1024 * 1024) {
    return jsonError("File too large (max 5MB)", 400);
  }

  try {
    await connectDB();
    const uploaded = await uploadImageBuffer(buf, "jobportal/companies/logos");
    return jsonOk({
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    });
  } catch (e) {
    console.error(e);
    return jsonError(e instanceof Error ? e.message : "Upload failed", 500);
  }
}
