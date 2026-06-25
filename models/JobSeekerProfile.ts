import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const educationSchema = new Schema(
  {
    degree: { type: String, required: true },
    institution: { type: String, required: true },
    year: { type: Number },
  },
  { _id: false }
);

const jobSeekerProfileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    phone: { type: String },
    location: { type: String },
    headline: { type: String },
    skills: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    experienceSummary: { type: String },
    education: [educationSchema],
    resumeUrl: { type: String },
    resumePublicId: { type: String },
    /** Original upload name (e.g. My_CV.pdf) for correct download headers */
    resumeFilename: { type: String },
  },
  { timestamps: true }
);

export type JobSeekerProfileDocument = InferSchemaType<
  typeof jobSeekerProfileSchema
> & { _id: mongoose.Types.ObjectId };

export const JobSeekerProfile =
  models.JobSeekerProfile ||
  model("JobSeekerProfile", jobSeekerProfileSchema);
