import type { UserDocument } from "@/models/User";
import { signToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { jsonOk } from "@/lib/api-helpers";
import { normalizeRole } from "@/lib/roles";
import { toPublicUser } from "@/lib/user-public";

export function issueAuthResponse(
  user: UserDocument,
  extras?: Record<string, unknown>
) {
  const role = normalizeRole(String(user.role)) ?? "job_seeker";
  const token = signToken({
    sub: user._id.toString(),
    email: user.email,
    role,
  });

  const res = jsonOk({
    user: toPublicUser(user),
    token,
    ...extras,
  });
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
