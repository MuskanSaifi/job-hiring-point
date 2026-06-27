import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open",
    },
  },
  { timestamps: true }
);

export type ContactMessageDocument = InferSchemaType<
  typeof contactMessageSchema
> & { _id: mongoose.Types.ObjectId };

export const ContactMessage =
  models.ContactMessage || model("ContactMessage", contactMessageSchema);
