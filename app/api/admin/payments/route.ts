import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { Payment } from "@/models/Payment";

export async function GET() {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  await connectDB();
  const payments = await Payment.find()
    .populate("userId", "name email role")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  return jsonOk({ payments });
}
