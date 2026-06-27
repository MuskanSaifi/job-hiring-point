import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const leadSchema = new Schema(
  {
    type: { type: String, enum: ["candidate", "recruiter"], required: true },
    fullName: { type: String, default: "" },
    contactPerson: { type: String, default: "" },
    companyName: { type: String, default: "" },
    mobile: { type: String, required: true },
    city: { type: String, default: "" },
    location: { type: String, default: "" },
    category: { type: String, default: "" },
    experience: { type: String, default: "" },
    role: { type: String, default: "" },
    qualification: { type: String, default: "" },
    vacancies: { type: String, default: "" },
  },
  { timestamps: true }
);

export type LeadDocument = InferSchemaType<typeof leadSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Lead = models.Lead || model("Lead", leadSchema);
