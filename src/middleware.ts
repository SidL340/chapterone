import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  isStaffRole,
} from "./lib/session";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Protect Admin APIs
  if (pathname.startsWith("/api/admin")) {
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    if (!isStaffRole(session.role)) {
      return NextResponse.json(
        { error: "Admin or staff permissions required" },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  // Protect Admin UI Pages
  if (pathname.startsWith("/admin")) {
    if (!session || !isStaffRole(session.role)) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      if (session && !isStaffRole(session.role)) {
        loginUrl.searchParams.set("reason", "staff_required");
      }
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Protect Member Portal APIs
  if (pathname.startsWith("/api/portal")) {
    if (!session) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // Protect Member Portal UI Pages
  if (pathname.startsWith("/portal")) {
    if (!session) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/portal/:path*",
    "/api/portal/:path*",
  ],
};
