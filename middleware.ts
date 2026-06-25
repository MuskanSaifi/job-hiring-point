import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { AUTH_COOKIE } from "@/lib/constants";
import type { UserRole } from "@/types";

const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "");

async function verifyEdge(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });
    const role = payload.role as UserRole | undefined;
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

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const session = token ? await verifyEdge(token) : null;
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/seeker")) {
    if (!session || session.role !== "job_seeker") {
      return NextResponse.redirect(new URL("/login?role=seeker", request.url));
    }
  }
  if (pathname.startsWith("/employer")) {
    if (!session || session.role !== "employer") {
      return NextResponse.redirect(new URL("/login?role=employer", request.url));
    }
  }
  if (pathname.startsWith("/admin")) {
    if (!session || session.role !== "admin") {
      return NextResponse.redirect(new URL("/login?role=admin", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/seeker/:path*", "/employer/:path*", "/admin/:path*"],
};
