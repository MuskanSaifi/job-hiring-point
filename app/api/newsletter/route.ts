import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { NewsletterSubscriber } from "@/models/NewsletterSubscriber";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Valid email is required");
    }

    await connectDB();
    await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { $set: { email, isActive: true } },
      { upsert: true }
    );

    return jsonOk({ message: "Subscribed! You'll receive weekly job alerts." });
  } catch {
    return jsonError("Something went wrong", 500);
  }
}
