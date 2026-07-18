import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";

const registrationBypassSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    enabled: { type: Boolean, default: false },
    /** Auto-disable after this time (null = until admin turns off) */
    expiresAt: { type: Date, default: null },
    bypassOtps: { type: [String], default: ["000000"] },
    /** When true, register flow requires mobile + SMS OTP */
    phoneRequiredOnRegister: { type: Boolean, default: true },
    /** When true, recruiter register requires company website */
    websiteRequiredOnRecruiterRegister: { type: Boolean, default: false },
    note: { type: String, default: "" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export type RegistrationBypassSettingsDocument = InferSchemaType<
  typeof registrationBypassSettingsSchema
> & { _id: mongoose.Types.ObjectId };

export const RegistrationBypassSettings =
  models.RegistrationBypassSettings ||
  model("RegistrationBypassSettings", registrationBypassSettingsSchema);
