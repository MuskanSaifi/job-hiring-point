import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const jobAlertSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    keywords: { type: String, default: "" },
    location: { type: String, default: "" },
    categorySlug: { type: String, default: "" },
    salaryMin: { type: Number, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type JobAlertDocument = InferSchemaType<typeof jobAlertSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const JobAlert =
  models.JobAlert || model("JobAlert", jobAlertSchema);
