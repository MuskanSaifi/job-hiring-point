import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const grievanceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    category: {
      type: String,
      enum: ["general", "fraud", "payment", "privacy", "harassment"],
      default: "general",
    },
    description: { type: String, required: true, trim: true, maxlength: 8000 },
    status: {
      type: String,
      enum: ["open", "in_review", "resolved"],
      default: "open",
    },
  },
  { timestamps: true }
);

export type GrievanceDocument = InferSchemaType<typeof grievanceSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Grievance =
  models.Grievance || model("Grievance", grievanceSchema);
