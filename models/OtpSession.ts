import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const otpSessionSchema = new Schema(
  {
    /** Normalized phone or email — used for verify lookup */
    identifier: { type: String, required: true, index: true },
    identifierType: { type: String, enum: ["phone", "email"], required: true },
    email: { type: String },
    phone: { type: String },
    codeHash: { type: String, default: null },
    /** 2Factor AUTOGEN session id (Details) — required to verify SMS OTP */
    providerSessionId: { type: String, default: null },
    purpose: { type: String, enum: ["register", "login"], required: true },
    name: { type: String },
    role: { type: String },
    companyWebsite: { type: String },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

otpSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type OtpSessionDocument = InferSchemaType<typeof otpSessionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const OtpSession =
  models.OtpSession || model("OtpSession", otpSessionSchema);
