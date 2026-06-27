import crypto from "crypto";
import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Payment } from "@/models/Payment";
import { User } from "@/models/User";
import { Job } from "@/models/Job";
import { parseJsonBody, razorpayVerifyBodySchema } from "@/lib/validation/request";
import { getSubscriptionPlans } from "@/lib/plans";

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["recruiter", "admin"]);
  if (error) return error;

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return jsonError("Razorpay is not configured", 503);
  }

  const parsed = await parseJsonBody(req, razorpayVerifyBodySchema);
  if (!parsed.ok) return parsed.response;

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } =
    parsed.data;

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expected !== razorpay_signature) {
    return jsonError("Invalid signature", 400);
  }

  await connectDB();
  const payment = await Payment.findOne({
    _id: paymentId,
    userId: session.sub,
    razorpayOrderId: razorpay_order_id,
  });

  if (!payment) {
    return jsonError("Payment record not found", 404);
  }

  payment.razorpayPaymentId = razorpay_payment_id;
  payment.razorpaySignature = razorpay_signature;
  payment.status = "paid";

  const kind = payment.purchaseKind ?? "legacy";

  if (kind === "subscription" && payment.subscriptionPlanKey) {
    const plans = getSubscriptionPlans();
    const def = plans[payment.subscriptionPlanKey as "pro" | "premium"];
    const days = payment.subscriptionDurationDays ?? def?.durationDays ?? 30;
    const until = new Date(Date.now() + days * 86_400_000);
    await User.findByIdAndUpdate(session.sub, {
      $set: {
        subscriptionPlan: payment.subscriptionPlanKey,
        subscriptionExpiresAt: until,
      },
    });
  }

  if (kind === "featured_job" && payment.jobId) {
    const days = payment.featuredDays ?? 14;
    const until = new Date(Date.now() + days * 86_400_000);
    await Job.findOneAndUpdate(
      { _id: payment.jobId, recruiterId: session.sub },
      { $set: { isFeatured: true, featuredExpiry: until } }
    );
  }

  await payment.save();

  return jsonOk({ ok: true, payment });
}
