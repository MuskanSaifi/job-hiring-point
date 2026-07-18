import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { fetchResumeFromCloudinary, sanitizeResumeFilename } from "@/lib/cloudinary";
import {
  countParsedFields,
  parseResumeBuffer,
  type ParsedResumeFields,
} from "@/lib/resume-parse";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";

export const runtime = "nodejs";

export async function POST() {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const profile = await JobSeekerProfile.findOne({ userId: session.sub }).lean();
  if (!profile?.resumeUrl && !profile?.resumePublicId) {
    return jsonError("Upload a resume first", 400);
  }

  const filename = sanitizeResumeFilename(profile.resumeFilename || "resume.pdf");

  try {
    const arrayBuffer = await fetchResumeFromCloudinary(
      profile.resumePublicId ?? "",
      profile.resumeUrl ?? undefined
    );
    const buffer = Buffer.from(arrayBuffer);
    const { text, fields } = await parseResumeBuffer(buffer, filename);

    if (countParsedFields(fields) === 0) {
      return jsonOk({
        fields: {} as ParsedResumeFields,
        message:
          "Could not detect profile fields in this resume. Try a text-based PDF or DOCX.",
        previewText: text.slice(0, 800),
      });
    }

    return jsonOk({
      fields,
      previewText: text.slice(0, 800),
    });
  } catch (e) {
    console.error("Resume parse failed:", e);
    return jsonError(
      e instanceof Error ? e.message : "Could not read resume for auto-fill",
      400
    );
  }
}
