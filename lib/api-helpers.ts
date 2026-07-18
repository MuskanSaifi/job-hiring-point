import { NextResponse } from "next/server";
import type { UserRole } from "@/types";
import { getSession, roleAllowed } from "@/lib/auth";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function jsonOk<T>(data: T, status = 200, headers?: Record<string, string>) {
  return NextResponse.json(data, { status, headers });
}

export async function requireAuth(roles?: UserRole[]) {
  const session = await getSession();
  if (!session) {
    return { session: null, error: jsonError("Unauthorized", 401) };
  }
  if (roles && !roleAllowed(session.role, roles)) {
    return { session: null, error: jsonError("Forbidden", 403) };
  }
  return { session, error: null as null };
}
