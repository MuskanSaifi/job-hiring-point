import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { AUTH_COOKIE } from "@/lib/constants";
import { normalizeRole } from "@/lib/roles";
import type { UserRole } from "@/types";

const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "");

async function verifyEdge(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });
    const role = normalizeRole(payload.role as string | undefined);
    const sub = payload.sub as string | undefined;
    if (!role || !sub) return null;
    return { sub, role };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  if (!process.env.JWT_SECRET) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/employer")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/employer/, "/recruiter");
    return NextResponse.redirect(url);
  }

  if (pathname === "/employers" || pathname.startsWith("/employers/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/employers/, "/recruiters");
    return NextResponse.redirect(url);
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const session = token ? await verifyEdge(token) : null;

  if (pathname.startsWith("/seeker")) {
    if (!session || session.role !== "job_seeker") {
      return NextResponse.redirect(new URL("/login?role=seeker", request.url));
    }
  }
  if (pathname.startsWith("/recruiter")) {
    if (!session || session.role !== "recruiter") {
      return NextResponse.redirect(new URL("/login?role=recruiter", request.url));
    }
  }
  if (pathname.startsWith("/admin")) {
    if (!session || session.role !== "admin") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/seeker/:path*",
    "/recruiter/:path*",
    "/admin/:path*",
    "/employer/:path*",
    "/employers",
    "/employers/:path*",
  ],
};
