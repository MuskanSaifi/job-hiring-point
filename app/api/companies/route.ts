import { connectDB } from "@/lib/db";
import { listCompaniesWithJobCounts } from "@/lib/company-queries";
import { jsonError } from "@/lib/api-helpers";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 24));

    await connectDB();
    const companies = await listCompaniesWithJobCounts(limit, q);
    return Response.json({ companies, total: companies.length });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load companies", 500);
  }
}
