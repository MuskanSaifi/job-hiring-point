import { jsonOk } from "@/lib/api-helpers";
import { getRegistrationPolicyView } from "@/services/registration-bypass.service";

/** Public registration/login policy for register & login pages */
export async function GET() {
  const policy = await getRegistrationPolicyView();
  return jsonOk(policy);
}
