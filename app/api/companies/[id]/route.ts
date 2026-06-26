import { connectDB } from "@/lib/db";
import { getCompanyById } from "@/lib/company-queries";
import { jsonError } from "@/lib/api-helpers";

type Props = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Props) {
  try {
    const { id } = await params;
    await connectDB();
    const company = await getCompanyById(id);
    if (!company) return jsonError("Company not found", 404);
    return Response.json({ company });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load company", 500);
  }
}
