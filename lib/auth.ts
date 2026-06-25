import { cookies } from "next/headers";
import { verifyToken } from "@/lib/jwt";
import type { UserRole } from "@/types";
import { AUTH_COOKIE } from "@/lib/constants";

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function roleAllowed(role: UserRole | undefined, allowed: UserRole[]) {
  return !!role && allowed.includes(role);
}
