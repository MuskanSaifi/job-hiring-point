import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";
import type { ApplicationStatus } from "@/types";

const applicationSchema = new Schema(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    seekerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "applied",
        "shortlisted",
        "rejected",
        "interview_scheduled",
        "hired",
        "withdrawn",
      ] satisfies ApplicationStatus[],
      default: "applied",
    },
    coverLetter: { type: String, maxlength: 5000 },
    recruiterNotes: { type: String, maxlength: 2000 },
    interviewAt: { type: Date },
    interviewNotes: { type: String },
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, seekerId: 1 }, { unique: true });

export type ApplicationDocument = InferSchemaType<
  typeof applicationSchema
> & { _id: mongoose.Types.ObjectId };

export const Application =
  models.Application || model("Application", applicationSchema);
