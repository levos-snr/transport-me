/**
 * proxy.ts
 * Place at: /home/levos_snr/Dev/transport-me/proxy.ts
 * (project root, same level as next.config.ts)
 *
 * Next.js 16: middleware.ts is renamed to proxy.ts
 * Export MUST be named `proxy` (not `middleware`)
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE = "better-auth.session_token";

/** Auth pages — redirect away if already signed in */
const AUTH_PREFIXES = [
  "/auth/login",
  "/auth/signup",
  "/auth/forgot-password",
];

/** Protected pages — redirect to login if not signed in */
const PROTECTED_PREFIXES = [
  "/user",
  "/driver",
  "/admin",
  "/dashboard",
  "/booking",
  "/auth/onboarding",
];

function matchesAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (p) =>
      pathname === p ||
      pathname.startsWith(p + "/") ||
      pathname.startsWith(p + "?"),
  );
}

// ✅ Next.js 16: export named `proxy` — NOT `middleware`
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip internals, static assets, and API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_vercel") ||
    /\.\w{1,6}$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
  const isAuthenticated = Boolean(sessionToken);

  // Signed-in user hitting an auth page → dashboard
  if (isAuthenticated && matchesAny(pathname, AUTH_PREFIXES)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Unauthenticated user hitting a protected page → login
  if (!isAuthenticated && matchesAny(pathname, PROTECTED_PREFIXES)) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)",
  ],
};
