import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import {
  uploadResumeBuffer,
  deleteResume,
  sanitizeResumeFilename,
} from "@/lib/cloudinary";

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  const form = await req.formData();
  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return jsonError("file is required");
  }

  const buf = Buffer.from(await file.arrayBuffer());

  const MAX_RESUME_BYTES = 5 * 1024 * 1024;
  const allowedTypes = new Set([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]);
  const ext = (file.name || "").toLowerCase();
  const allowedExt = ext.endsWith(".pdf") || ext.endsWith(".doc") || ext.endsWith(".docx");
  if (buf.length > MAX_RESUME_BYTES) {
    return jsonError("Resume must be under 5 MB");
  }
  if (file.type && !allowedTypes.has(file.type) && !allowedExt) {
    return jsonError("Upload a PDF or Word document (.pdf, .doc, .docx)");
  }

  await connectDB();
  const existing = await JobSeekerProfile.findOne({ userId: session.sub });
  if (existing?.resumePublicId) {
    try {
      await deleteResume(existing.resumePublicId);
    } catch {
      /* ignore */
    }
  }

  try {
    const resumeFilename = sanitizeResumeFilename(file.name || "resume.pdf");
    const uploaded = await uploadResumeBuffer(buf, {
      userId: session.sub,
      originalFilename: resumeFilename,
    });
    const profile = await JobSeekerProfile.findOneAndUpdate(
      { userId: session.sub },
      {
        $set: {
          resumeUrl: uploaded.secure_url,
          resumePublicId: uploaded.public_id,
          resumeFilename,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return jsonOk({ profile });
  } catch (e) {
    console.error(e);
    return jsonError(
      e instanceof Error ? e.message : "Resume upload failed",
      500
    );
  }
}
