import { cookies } from "next/headers";
import { verifyToken } from "@/lib/jwt";
import { AUTH_COOKIE } from "@/lib/constants";
import { normalizeRole, roleAllowed as checkRole } from "@/lib/roles";
import type { UserRole } from "@/types";

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const role = normalizeRole(payload.role);
  if (!role) return null;
  return { ...payload, role };
}

export function roleAllowed(role: string | undefined, allowed: UserRole[]) {
  return checkRole(role, allowed);
}
