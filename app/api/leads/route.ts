import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { Lead } from "@/models/Lead";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const type = body.type as string;

    if (type !== "candidate" && type !== "recruiter") {
      return jsonError("Invalid form type", 400);
    }

    const mobile = String(body.mobile ?? "").trim();
    if (!mobile || mobile.length < 10) {
      return jsonError("Valid mobile number is required", 400);
    }

    if (type === "candidate") {
      const fullName = String(body.fullName ?? "").trim();
      const city = String(body.city ?? "").trim();
      const category = String(body.category ?? "").trim();
      const role = String(body.role ?? "").trim();

      if (!fullName || !city || !category || !role) {
        return jsonError("Please fill all required fields", 400);
      }

      await connectDB();
      await Lead.create({
        type: "candidate",
        fullName,
        mobile,
        city,
        category,
        experience: String(body.experience ?? "").trim(),
        role,
        qualification: String(body.qualification ?? "").trim(),
      });

      return jsonOk({ message: "Application submitted successfully" });
    }

    const companyName = String(body.companyName ?? "").trim();
    const contactPerson = String(body.contactPerson ?? "").trim();
    const location = String(body.location ?? "").trim();
    const category = String(body.category ?? "").trim();
    const role = String(body.role ?? "").trim();

    if (!companyName || !contactPerson || !location || !category || !role) {
      return jsonError("Please fill all required fields", 400);
    }

    await connectDB();
    await Lead.create({
      type: "recruiter",
      companyName,
      contactPerson,
      mobile,
      location,
      category,
      role,
      vacancies: String(body.vacancies ?? "").trim(),
    });

    return jsonOk({ message: "Requirement submitted successfully" });
  } catch {
    return jsonError("Something went wrong. Please try again.", 500);
  }
}
