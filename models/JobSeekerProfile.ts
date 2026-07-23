import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const educationSchema = new Schema(
  {
    degree: { type: String, required: true },
    institution: { type: String, required: true },
    year: { type: Number },
  },
  { _id: false }
);

const jobPreferencesSchema = new Schema(
  {
    preferredJobTypes: [{ type: String }],
    preferredWorkModes: [{ type: String }],
    preferredLocations: [{ type: String }],
    preferredIndustries: [{ type: String }],
    preferredRoles: [{ type: String }],
    expectedSalaryMin: { type: Number, default: null },
    expectedSalaryMax: { type: Number, default: null },
    openToRelocate: { type: Boolean, default: false },
    noticePeriod: { type: String, default: "" },
    employmentStatus: { type: String, default: "" },
    shiftPreferences: [{ type: String }],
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
    /** Current residence: city, state, country (where you live) */
    location: { type: String },
    /** Optional street, area, landmark, pincode */
    addressLine: { type: String },
    headline: { type: String },
    skills: [{ type: String }],
    experienceYears: { type: Number },
    experienceSummary: { type: String },
    education: [educationSchema],
    resumeUrl: { type: String },
    resumePublicId: { type: String },
    /** Original upload name (e.g. My_CV.pdf) for correct download headers */
    resumeFilename: { type: String },
    jobPreferences: { type: jobPreferencesSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export type JobSeekerProfileDocument = InferSchemaType<
  typeof jobSeekerProfileSchema
> & { _id: mongoose.Types.ObjectId };

export const JobSeekerProfile =
  models.JobSeekerProfile ||
  model("JobSeekerProfile", jobSeekerProfileSchema);
