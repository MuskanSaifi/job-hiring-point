import { connectDB } from "@/lib/db";
import { requireAuth, jsonError, jsonOk } from "@/lib/api-helpers";
import { parseJsonBody, recruiterCompanyUpdateSchema } from "@/lib/validation/request";
import { Company } from "@/models/Company";
import { normalizeWebsite } from "@/lib/website";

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

  const parsed = await parseJsonBody(req, recruiterCompanyUpdateSchema);
  if (!parsed.ok) return parsed.response;

  const { name, description, website, industry, companySize, logoUrl } = parsed.data;

  let normalizedWebsite: string | undefined;
  const rawWebsite = website?.trim() ?? "";
  if (rawWebsite) {
    const normalized = normalizeWebsite(rawWebsite);
    if (!normalized) {
      return jsonError("Enter a valid company website (e.g. https://company.com)");
    }
    normalizedWebsite = normalized;
  }

  await connectDB();
  const company = await Company.findOneAndUpdate(
    { ownerId: session.sub },
    {
      $set: {
        name: name.trim(),
        description: description?.trim() ?? "",
        website: normalizedWebsite ?? "",
        industry: industry?.trim() ?? "",
        companySize: companySize?.trim() ?? "",
        logoUrl: logoUrl?.trim() ?? "",
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  ).lean();

  return jsonOk({ company });
}
