import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const companySchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    name: { type: String, required: true },
    description: { type: String },
    website: { type: String },
    industry: { type: String },
    companySize: { type: String },
    logoUrl: { type: String },
  },
  { timestamps: true }
);

export type CompanyDocument = InferSchemaType<typeof companySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Company = models.Company || model("Company", companySchema);
