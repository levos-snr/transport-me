// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: proxy.ts  (project root, same level as app/ and next.config.ts)
//
// KEY FIX: Allow requests with ?ott= through without a session cookie.
//
// The crossDomain plugin works like this:
//   1. Google redirects browser to /dashboard?ott=<token>
//   2. Client-side code on /dashboard calls POST /api/auth/cross-domain/
//      one-time-token/verify to exchange the OTT for a session cookie
//   3. Session cookie is now set → user is authenticated
//
// The problem: proxy.ts runs BEFORE the client can call verify.
// It sees no session cookie and redirects to /auth/login.
// The OTT verification then fires on the login page — too late.
//
// Fix: if the request has ?ott= in the query string, let it through.
// The dashboard page itself handles the unauthenticated/loading state
// while the OTT exchange completes client-side.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ── Better-auth session cookie names ─────────────────────────────────────
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token", // HTTPS / production variant
];

// ── Routes that are always public ────────────────────────────────────────
const PUBLIC_PREFIXES = [
  "/auth", // /auth/login, /auth/signup, /auth/onboarding, /auth/verify-2fa,
  // /auth/forgot-password, /auth/reset-password
  "/api/auth", // Better Auth proxy handler
  "/api", // All other API routes
];

function isPublic(pathname: string): boolean {
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function hasSession(request: NextRequest): boolean {
  return SESSION_COOKIE_NAMES.some((name) => {
    const cookie = request.cookies.get(name);
    return !!cookie?.value && cookie.value.length > 10;
  });
}

// ── Proxy function ────────────────────────────────────────────────────────
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Always allow public routes through
  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  // ── CRITICAL FIX: allow OTT (one-time-token) requests through ──────────
  // When crossDomain plugin is used, Google redirects to e.g.:
  //   /dashboard?ott=R4rmqdJOM7zv60F0a9V2QF9uZXMrPqcL
  // The client-side code on that page then calls:
  //   POST /api/auth/cross-domain/one-time-token/verify
  // to exchange the OTT for a real session cookie.
  //
  // proxy.ts runs server-side BEFORE the client can do that exchange,
  // so there is no session cookie yet. Without this check, proxy would
  // redirect the user to /auth/login before the OTT is ever verified.
  if (searchParams.has("ott")) {
    return NextResponse.next();
  }

  // No session cookie → redirect to login, preserving the intended URL
  if (!hasSession(request)) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Session cookie present — let through.
  // Authoritative Convex JWT validation happens client-side in
  // app/(dashboard)/layout.tsx via <Authenticated> / <Unauthenticated>.
  return NextResponse.next();
}

// ── Matcher ───────────────────────────────────────────────────────────────
// Only run proxy on dashboard routes.
// Static assets, Next.js internals, and API routes are excluded.
export const config = {
  matcher: ["/dashboard/:path*", "/user/:path*", "/driver/:path*", "/admin/:path*"],
};
