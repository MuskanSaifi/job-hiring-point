import { requireAuth, jsonOk, jsonError } from "@/lib/api-helpers";
import { parseJsonBody, registrationPolicyUpdateSchema } from "@/lib/validation/request";
import {
  getRegistrationPolicyView,
  updateRegistrationPolicy,
} from "@/services/registration-bypass.service";

export async function GET() {
  const { error } = await requireAuth(["admin"]);
  if (error) return error;

  const policy = await getRegistrationPolicyView();
  return jsonOk(policy);
}

export async function PATCH(req: Request) {
  const { session, error } = await requireAuth(["admin"]);
  if (error) return error;

  const parsed = await parseJsonBody(req, registrationPolicyUpdateSchema);
  if (!parsed.ok) return parsed.response;

  try {
    const policy = await updateRegistrationPolicy({
      ...parsed.data,
      adminUserId: session!.sub,
    });
    return jsonOk(policy);
  } catch (e) {
    return jsonError(e instanceof Error ? e.message : "Could not save", 400);
  }
}
