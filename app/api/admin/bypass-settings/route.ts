import { requireAuth, jsonOk, jsonError } from "@/lib/api-helpers";
import { bypassSettingsUpdateSchema, parseJsonBody } from "@/lib/validation/request";
import {
  getBypassSettingsView,
  updateBypassSettings,
} from "@/services/registration-bypass.service";

export async function GET() {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const settings = await getBypassSettingsView();
  return jsonOk({ settings }, 200, { "Cache-Control": "no-store" });
}

export async function PATCH(req: Request) {
  const { session, error } = await requireAuth(["admin"]);
  if (error) return error;

  const parsed = await parseJsonBody(req, bypassSettingsUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const settings = await updateBypassSettings({
      ...parsed.data,
      adminUserId: session!.sub,
    });
    return jsonOk({ settings }, 200, { "Cache-Control": "no-store" });
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Could not save", 400);
  }
}
