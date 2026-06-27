import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const newsletterSubscriberSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export type NewsletterSubscriberDocument = InferSchemaType<
  typeof newsletterSubscriberSchema
> & { _id: mongoose.Types.ObjectId };

export const NewsletterSubscriber =
  models.NewsletterSubscriber ||
  model("NewsletterSubscriber", newsletterSubscriberSchema);
