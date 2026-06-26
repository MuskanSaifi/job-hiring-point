import mongoose, { Schema, models, model } from "mongoose";

const passwordResetTokenSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, index: true },
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

export const PasswordResetToken =
  models.PasswordResetToken || model("PasswordResetToken", passwordResetTokenSchema);
