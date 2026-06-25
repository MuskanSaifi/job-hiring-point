import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Payment } from "@/models/Payment";
import mongoose from "mongoose";
import type { PaymentStatus } from "@/types";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const { id } = await ctx.params;
  if (!mongoose.isValidObjectId(id)) {
    return jsonError("Invalid id");
  }

  const { status } = (await req.json()) as { status?: PaymentStatus };
  const allowed: PaymentStatus[] = ["created", "paid", "failed", "refunded"];
  if (!status || !allowed.includes(status)) {
    return jsonError("Invalid status");
  }

  await connectDB();
  const payment = await Payment.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true }
  ).lean();

  if (!payment) {
    return jsonError("Not found", 404);
  }

  return jsonOk({ payment });
}
