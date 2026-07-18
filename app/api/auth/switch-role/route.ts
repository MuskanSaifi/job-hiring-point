import { connectDB } from "@/lib/db";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { issueAuthResponse } from "@/lib/auth-response";
import { parseJsonBody, roleSwitchSchema } from "@/lib/validation/request";
import {
  getRoleSwitchEligibility,
  RoleSwitchError,
  switchUserRole,
} from "@/services/role-switch.service";

export async function GET() {
  const { session, error } = await requireAuth(["job_seeker", "recruiter"]);
  if (error) return error;

  await connectDB();
  const eligibility = await getRoleSwitchEligibility(session.sub, session.role);
  if (!eligibility) {
    return jsonError("Role switch is not available for this account", 403);
  }

  return Response.json(eligibility);
}

export async function POST(req: Request) {
  const { session, error } = await requireAuth(["job_seeker", "recruiter"]);
  if (error) return error;

  const parsed = await parseJsonBody(req, roleSwitchSchema);
  if (!parsed.ok) return parsed.response;

  await connectDB();

  try {
    const { user } = await switchUserRole(session.sub, parsed.data.newRole);
    return issueAuthResponse(user);
  } catch (e) {
    if (e instanceof RoleSwitchError) {
      return Response.json(
        { error: e.message, blockers: e.blockers ?? [] },
        { status: e.status }
      );
    }
    console.error(e);
    return jsonError("Server error", 500);
  }
}
