import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { ContactMessage } from "@/models/ContactMessage";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const subject = String(body.subject ?? "").trim();
    const message = String(body.message ?? "").trim();

    if (!name || !email || !subject || !message) {
      return jsonError("All fields are required");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Invalid email");
    }

    await connectDB();
    await ContactMessage.create({ name, email, subject, message });

    return jsonOk({ message: "Message received. We'll respond within 24 hours." });
  } catch {
    return jsonError("Something went wrong", 500);
  }
}
