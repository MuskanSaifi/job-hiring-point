import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { Company } from "@/models/Company";

export async function GET() {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  await connectDB();
  const company = await Company.findOne({ ownerId: session.sub }).lean();
  return jsonOk({ company });
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["recruiter"]);
  if (error) return error;

  const body = await req.json();
  const { name, description, website, industry, companySize, logoUrl } =
    body as Record<string, string | undefined>;

  if (!name?.trim()) {
    return jsonError("Company name is required");
  }

  await connectDB();
  const company = await Company.findOneAndUpdate(
    { ownerId: session.sub },
    {
      $set: {
        name: name.trim(),
        description: description ?? "",
        website: website ?? "",
        industry: industry ?? "",
        companySize: companySize ?? "",
        logoUrl: logoUrl ?? "",
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();

  return jsonOk({ company });
}
