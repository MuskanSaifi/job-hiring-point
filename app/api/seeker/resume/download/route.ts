import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import {
  fetchResumeFromCloudinary,
  resumeContentType,
  sanitizeResumeFilename,
} from "@/lib/cloudinary";

export async function GET(req: Request) {
  const { session, error } = await requireAuth(["job_seeker"]);
  if (error) return error;

  await connectDB();
  const profile = await JobSeekerProfile.findOne({ userId: session.sub }).lean();
  if (!profile?.resumeUrl && !profile?.resumePublicId) {
    return jsonError("No resume uploaded", 404);
  }

  const filename = sanitizeResumeFilename(
    profile.resumeFilename || "resume.pdf"
  );
  const inline = new URL(req.url).searchParams.get("inline") === "1";
  const disposition = inline
    ? `inline; filename="${filename}"`
    : `attachment; filename="${filename}"`;

  try {
    const body = await fetchResumeFromCloudinary(
      profile.resumePublicId ?? "",
      profile.resumeUrl ?? undefined,
      inline ? undefined : { attachmentFilename: filename }
    );

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": resumeContentType(filename),
        "Content-Disposition": disposition,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    console.error("Resume download failed:", e);
    return jsonError("Could not fetch resume from storage", 502);
  }
}
