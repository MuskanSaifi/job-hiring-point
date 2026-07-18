import { connectDB } from "@/lib/db";
import { requireAuth, jsonOk, jsonError } from "@/lib/api-helpers";
import { isRegistrationBypassActive, getBypassSettingsView } from "@/services/registration-bypass.service";
import {
  adminBulkCreateSchema,
  adminQuickCreateSchema,
  parseJsonBody,
} from "@/lib/validation/request";
import {
  QuickCreateError,
  parseBulkQuickCreateLines,
  quickCreateBulk,
  quickCreateUser,
} from "@/services/admin-quick-create.service";

function skillsFromString(raw?: string) {
  if (!raw?.trim()) return undefined;
  return raw
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 30);
}

export async function POST(req: Request) {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  if (!(await isRegistrationBypassActive())) {
    return jsonError(
      "Registration bypass is off. Enable it from Admin → Data entry → Bypass settings.",
      403
    );
  }

  try {
    await connectDB();
    const url = new URL(req.url);
    const mode = url.searchParams.get("mode");

    if (mode === "bulk") {
      const parsed = await parseJsonBody(req, adminBulkCreateSchema);
      if (!parsed.ok) return parsed.response;

      let inputs;
      try {
        inputs = parseBulkQuickCreateLines(parsed.data.lines);
      } catch (e) {
        return jsonError(
          e instanceof QuickCreateError ? e.message : "Invalid bulk format",
          400
        );
      }

      if (inputs.length === 0) {
        return jsonError("No valid rows to import", 400);
      }
      if (inputs.length > 100) {
        return jsonError("Maximum 100 rows per import", 400);
      }

      const result = await quickCreateBulk(inputs);
      return jsonOk(result);
    }

    const parsed = await parseJsonBody(req, adminQuickCreateSchema);
    if (!parsed.ok) return parsed.response;

    const d = parsed.data;
    const created = await quickCreateUser({
      phone: d.phone?.trim() || undefined,
      email: d.email?.trim() || undefined,
      password: d.password?.trim() || undefined,
      name: d.name,
      role: d.role,
      location: d.location,
      headline: d.headline,
      skills: skillsFromString(d.skills),
      experienceYears: d.experienceYears,
      companyName: d.companyName,
      companyIndustry: d.companyIndustry,
    });

    return jsonOk({ user: created });
  } catch (e) {
    if (e instanceof QuickCreateError) {
      return jsonError(e.message, e.status);
    }
    console.error(e);
    return jsonError("Server error", 500);
  }
}

export async function GET() {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const settings = await getBypassSettingsView();
  return jsonOk({
    enabled: settings.active,
    bypassOtps: settings.active ? settings.bypassOtps : [],
    settings,
  });
}
