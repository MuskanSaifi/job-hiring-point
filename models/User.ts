import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";
import type { SubscriptionPlan, UserRole } from "@/types";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, unique: true, sparse: true },
    phoneVerified: { type: Boolean, default: false },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: ["job_seeker", "recruiter", "admin"] satisfies UserRole[],
      required: true,
    },
    isActive: { type: Boolean, default: true },
    subscriptionPlan: {
      type: String,
      enum: ["free", "pro", "premium"] satisfies SubscriptionPlan[],
      default: "free",
    },
    subscriptionExpiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, subscriptionPlan: 1 });

export type UserDocument = InferSchemaType<typeof userSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const User = models.User || model("User", userSchema);
