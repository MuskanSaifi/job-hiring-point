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

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-cache, no-store, max-age=0, must-revalidate",
  "CDN-Cache-Control": "no-store",
} as const;

function noStoreRedirect(url: URL) {
  const response = NextResponse.redirect(url);
  for (const [key, value] of Object.entries(NO_STORE_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

function noStoreNext() {
  const response = NextResponse.next();
  for (const [key, value] of Object.entries(NO_STORE_HEADERS)) {
    response.headers.set(key, value);
  }
  return response;
}

export async function middleware(request: NextRequest) {
  if (!process.env.JWT_SECRET) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/employer")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/employer/, "/recruiter");
    return noStoreRedirect(url);
  }

  if (pathname === "/employers" || pathname.startsWith("/employers/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/employers/, "/recruiters");
    return noStoreRedirect(url);
  }

  if (
    pathname === "/login" ||
    pathname === "/login/recruiter" ||
    pathname === "/login/seeker" ||
    pathname === "/login/admin" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/reset-password")
  ) {
    if (pathname === "/login") {
      const role = request.nextUrl.searchParams.get("role");
      if (role === "recruiter" || role === "employer") {
        const url = new URL("/login/recruiter", request.url);
        const redirect = request.nextUrl.searchParams.get("redirect");
        if (redirect) url.searchParams.set("redirect", redirect);
        return noStoreRedirect(url);
      }
      if (role === "seeker") {
        const url = new URL("/login/seeker", request.url);
        const redirect = request.nextUrl.searchParams.get("redirect");
        if (redirect) url.searchParams.set("redirect", redirect);
        return noStoreRedirect(url);
      }
    }
    return noStoreNext();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const session = token ? await verifyEdge(token) : null;

  if (pathname.startsWith("/seeker")) {
    if (!session || session.role !== "job_seeker") {
      const login = new URL("/login/seeker", request.url);
      login.searchParams.set("redirect", pathname);
      return noStoreRedirect(login);
    }
  }
  if (pathname.startsWith("/recruiter")) {
    if (!session || session.role !== "recruiter") {
      const login = new URL("/login/recruiter", request.url);
      login.searchParams.set("redirect", pathname);
      return noStoreRedirect(login);
    }
  }
  if (pathname.startsWith("/admin")) {
    if (!session || session.role !== "admin") {
      const login = new URL("/login/admin", request.url);
      login.searchParams.set("redirect", pathname);
      return noStoreRedirect(login);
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
    "/login",
    "/login/recruiter",
    "/login/seeker",
    "/login/admin",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/reset-password/:path*",
  ],
};
