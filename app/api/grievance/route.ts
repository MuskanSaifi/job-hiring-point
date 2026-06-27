import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { Grievance } from "@/models/Grievance";

const CATEGORIES = ["general", "fraud", "payment", "privacy", "harassment"] as const;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const category = String(body.category ?? "general");
    const description = String(body.description ?? "").trim();

    if (!name || !email || !description) {
      return jsonError("Name, email, and description are required");
    }
    if (!CATEGORIES.includes(category as (typeof CATEGORIES)[number])) {
      return jsonError("Invalid category");
    }

    await connectDB();
    await Grievance.create({ name, email, category, description });

    return jsonOk({
      message: "Grievance submitted. We will respond within 7 working days.",
    });
  } catch {
    return jsonError("Something went wrong", 500);
  }
}
