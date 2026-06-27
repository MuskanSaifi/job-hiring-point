import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Payment } from "@/models/Payment";
import { Job } from "@/models/Job";
import Razorpay from "razorpay";
import { parseJsonBody, createOrderBodySchema } from "@/lib/validation/request";
import { getSubscriptionPlans, getFeaturedDailyPaise } from "@/lib/plans";
import mongoose from "mongoose";

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["recruiter", "admin"]);
  if (error) return error;

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return jsonError("Razorpay is not configured", 503);
  }

  const parsed = await parseJsonBody(req, createOrderBodySchema);
  if (!parsed.ok) return parsed.response;

  await connectDB();

  if (parsed.data.purchaseKind === "subscription") {
    if (session.role !== "recruiter") {
      return jsonError("Only recruiters can buy subscriptions", 403);
    }
    const plans = getSubscriptionPlans();
    const def = plans[parsed.data.planKey];
    const payment = await Payment.create({
      userId: session.sub,
      planName: `Subscription — ${def.label}`,
      amountPaise: def.amountPaise,
      status: "created",
      purchaseKind: "subscription",
      subscriptionPlanKey: parsed.data.planKey,
      subscriptionDurationDays: def.durationDays,
      metadata: { planKey: parsed.data.planKey },
    });

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await rzp.orders.create({
      amount: payment.amountPaise,
      currency: "INR",
      receipt: `sub_${payment._id.toString().slice(-12)}`,
      notes: { paymentId: payment._id.toString(), kind: "subscription" },
    });

    payment.razorpayOrderId = order.id;
    await payment.save();

    return jsonOk({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId,
      paymentId: payment._id.toString(),
    });
  }

  const { jobId, featuredDays = 14 } = parsed.data;
  if (session.role !== "recruiter") {
    return jsonError("Only recruiters can feature jobs", 403);
  }

  const job = await Job.findOne({
    _id: jobId,
    recruiterId: session.sub,
  }).select("_id status");

  if (!job) {
    return jsonError("Job not found", 404);
  }
  if (!["published", "pending_review"].includes(job.status)) {
    return jsonError(
      "Only pending or published jobs can be boosted as featured",
      400
    );
  }

  const daily = getFeaturedDailyPaise();
  const amountPaise = daily * featuredDays;

  const payment = await Payment.create({
    userId: session.sub,
    planName: `Featured job (${featuredDays}d)`,
    amountPaise,
    status: "created",
    purchaseKind: "featured_job",
    jobId: new mongoose.Types.ObjectId(jobId),
    featuredDays,
    metadata: { jobId, featuredDays },
  });

  const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const order = await rzp.orders.create({
    amount: payment.amountPaise,
    currency: "INR",
    receipt: `feat_${payment._id.toString().slice(-12)}`,
    notes: { paymentId: payment._id.toString(), kind: "featured_job", jobId },
  });

  payment.razorpayOrderId = order.id;
  await payment.save();

  return jsonOk({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId,
    paymentId: payment._id.toString(),
  });
}
