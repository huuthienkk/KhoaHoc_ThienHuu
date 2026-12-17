import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { isAdminEmail } from "@/lib/auth/roles";
import { verifySessionToken } from "@/lib/auth/session-token";

const protectedPaths = ["/dashboard", "/profile", "/lessons", "/admin"];
const authPaths = ["/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rawCookie = request.cookies.get("session")?.value;
  const session = await verifySessionToken(rawCookie);

  const isProtected = protectedPaths.some((path) => pathname.startsWith(path));
  const isAuthPage = authPaths.some((path) => pathname.startsWith(path));

  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    const response = NextResponse.redirect(loginUrl);
    if (rawCookie) {
      response.cookies.delete("session");
    }
    return response;
  }

  if (isAuthPage && session) {
    const isForcedRelogin =
      request.nextUrl.searchParams.has("expired") || request.nextUrl.searchParams.has("suspended");
    if (isForcedRelogin) {
      const response = NextResponse.next();
      response.cookies.delete("session");
      return response;
    }

    const target = isAdminEmail(session.email) ? "/admin" : "/dashboard";
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/profile/:path*", "/lessons/:path*", "/admin/:path*", "/login"]
};
