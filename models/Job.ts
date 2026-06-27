import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";
import type { JobModerationStatus } from "@/types";

const jobSchema = new Schema(
  {
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },
    title: { type: String, required: true },
    descriptionHtml: { type: String, required: true },
    salaryMin: { type: Number, required: true },
    salaryMax: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    location: { type: String, required: true },
    requiredSkills: [{ type: String }],
    experienceMinYears: { type: Number, default: 0 },
    jobType: {
      type: String,
      enum: ["full_time", "part_time", "contract", "internship", "remote"],
      default: "full_time",
    },
    status: {
      type: String,
      enum: [
        "draft",
        "pending_review",
        "published",
        "rejected",
        "closed",
      ] satisfies JobModerationStatus[],
      default: "pending_review",
    },
    moderationNote: { type: String },
    publishedAt: { type: Date },
    views: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    featuredExpiry: { type: Date, default: null },
  },
  { timestamps: true }
);

/** Public job listings: featured first, then recency. */
jobSchema.index({ status: 1, isFeatured: -1, featuredExpiry: -1, createdAt: -1 });
jobSchema.index({ recruiterId: 1, status: 1 });
jobSchema.index(
  { featuredExpiry: 1 },
  { partialFilterExpression: { isFeatured: true } }
);

export type JobDocument = InferSchemaType<typeof jobSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Job = models.Job || model("Job", jobSchema);
