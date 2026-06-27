import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { Application } from "@/models/Application";
import { JobSeekerProfile } from "@/models/JobSeekerProfile";
import {
  fetchResumeFromCloudinary,
  resumeContentType,
  sanitizeResumeFilename,
} from "@/lib/cloudinary";
import mongoose from "mongoose";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  await connectDB();
  const app = await Application.findById(id).populate({
    path: "jobId",
    select: "recruiterId",
  });
  if (!app?.jobId) {
    return jsonError("Not found", 404);
  }
  const job = app.jobId as unknown as { recruiterId: mongoose.Types.ObjectId };
  if (job.recruiterId.toString() !== session.sub) {
    return jsonError("Forbidden", 403);
  }

  const profile = await JobSeekerProfile.findOne({ userId: app.seekerId }).lean();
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
    console.error("Recruiter resume download failed:", e);
    return jsonError("Could not fetch resume", 502);
  }
}
