import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Company } from "@/models/Company";
import { Job } from "@/models/Job";
import { Category } from "@/models/Category";
import mongoose from "mongoose";
import type { JobModerationStatus } from "@/types";
import { assertRecruiterCanCreateJob } from "@/services/subscription.service";
import {
  recruiterJobCreateSchema,
  parseJsonBody,
} from "@/lib/validation/request";

export async function GET() {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  await connectDB();
  const company = await Company.findOne({ ownerId: session.sub });
  if (!company) {
    return jsonOk({ jobs: [] });
  }

  const jobs = await Job.find({ recruiterId: session.sub })
    .sort({ isFeatured: -1, featuredExpiry: -1, createdAt: -1 })
    .lean();

  return jsonOk({ jobs });
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const parsed = await parseJsonBody(req, recruiterJobCreateSchema);
  if (!parsed.ok) return parsed.response;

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
    jobType,
  } = parsed.data;

  await connectDB();

  const gate = await assertRecruiterCanCreateJob(session.sub);
  if (!gate.ok) {
    return jsonError(gate.error, 403);
  }

  const company = await Company.findOne({ ownerId: session.sub });
  if (!company) {
    return jsonError("Create your company profile first", 400);
  }

  let jobStatus: JobModerationStatus = "pending_review";
  if (status === "draft") {
    jobStatus = "draft";
  }

  let categoryRef: mongoose.Types.ObjectId | null | undefined = undefined;
  if (categoryId !== undefined && categoryId !== null && categoryId !== "") {
    const cat = await Category.findById(categoryId).select("_id").lean();
    if (!cat) {
      return jsonError("Category not found", 400);
    }
    categoryRef = cat._id as mongoose.Types.ObjectId;
  } else if (categoryId === null || categoryId === "") {
    categoryRef = null;
  }

  const job = await Job.create({
    recruiterId: session.sub,
    companyId: company._id,
    title: title.trim(),
    descriptionHtml,
    salaryMin,
    salaryMax,
    location: location.trim(),
    requiredSkills: requiredSkills?.length ? requiredSkills : [],
    experienceMinYears: experienceMinYears ?? 0,
    jobType: jobType ?? "full_time",
    status: jobStatus,
    ...(categoryRef !== undefined ? { categoryId: categoryRef } : {}),
  });

  return jsonOk({ job });
}
