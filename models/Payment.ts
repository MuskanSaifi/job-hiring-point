import mongoose, { Schema, type InferSchemaType, models, model } from "mongoose";
import type { PaymentPurchaseKind, PaymentStatus } from "@/types";

const paymentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planName: { type: String, required: true },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "refunded"] satisfies PaymentStatus[],
      default: "created",
    },
    metadata: { type: Schema.Types.Mixed },
    purchaseKind: {
      type: String,
      enum: ["subscription", "featured_job", "legacy"] satisfies PaymentPurchaseKind[],
      default: "legacy",
    },
    jobId: { type: Schema.Types.ObjectId, ref: "Job", default: null },
    /** For subscription purchases: pro | premium */
    subscriptionPlanKey: { type: String, default: null },
    subscriptionDurationDays: { type: Number, default: null },
    featuredDays: { type: Number, default: null },
  },
  { timestamps: true }
);

paymentSchema.index({ userId: 1, status: 1, createdAt: -1 });
paymentSchema.index({ jobId: 1, purchaseKind: 1 });

export type PaymentDocument = InferSchemaType<typeof paymentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Payment = models.Payment || model("Payment", paymentSchema);
