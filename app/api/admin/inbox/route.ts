import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk } from "@/lib/api-helpers";
import { ContactMessage } from "@/models/ContactMessage";
import { Grievance } from "@/models/Grievance";
import { Lead } from "@/models/Lead";
import { NewsletterSubscriber } from "@/models/NewsletterSubscriber";

export async function GET() {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  await connectDB();
  const [contacts, grievances, leads, newsletterCount] = await Promise.all([
    ContactMessage.find().sort({ createdAt: -1 }).limit(50).lean(),
    Grievance.find().sort({ createdAt: -1 }).limit(50).lean(),
    Lead.find().sort({ createdAt: -1 }).limit(50).lean(),
    NewsletterSubscriber.countDocuments({ isActive: true }),
  ]);

  return jsonOk({ contacts, grievances, leads, newsletterCount });
}
