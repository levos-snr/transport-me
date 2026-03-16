/**
 * proxy.ts  (Next.js 16 — export named `proxy`, not `middleware`)
 *
 * MINIMAL approach per Better Auth docs:
 *  - Block unauthenticated access to protected routes → /auth/login
 *  - Redirect signed-in users away from auth pages → /dashboard
 *
 * ALL onboarding / role-routing logic lives in app/dashboard/page.tsx.
 * Putting that logic here caused the infinite loop:
 *   /dashboard → fetchAuthQuery(profile) returns null → redirect /auth/onboarding
 *   /auth/onboarding completes → redirect /dashboard → profile null again (race) → loop
 *
 * getSessionCookie() is a fast cookie-only check (no DB/network).
 * Real validation still happens inside each Convex function.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PROTECTED = ["/user", "/driver", "/admin", "/dashboard", "/booking"];
const AUTH_ONLY  = ["/auth/login", "/auth/signup", "/auth/forgot-password"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip Next.js internals, static files, API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    /\.\w+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const session = getSessionCookie(request);

  const isProtected = PROTECTED.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
  const isAuthPage = AUTH_ONLY.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );

  // No session + protected route → login
  if (!session && isProtected) {
    const url = new URL("/auth/login", request.url);
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  // Has session + auth page → dashboard hub
  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
