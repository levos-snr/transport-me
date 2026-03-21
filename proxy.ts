// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: proxy.ts  (project root, same level as app/ and next.config.ts)
//
// PURPOSE:
//   Optimistic auth guard for the (dashboard) route group.
//   Checks for a valid better-auth session cookie and redirects to /auth/login
//   when it is missing — before any page renders.
//
// IMPORTANT NOTES:
//   1. This is an *optimistic* check (cookie presence + JWT shape), NOT a full
//      DB session lookup. The client-side Convex `<Authenticated>` wrapper in
//      app/(dashboard)/layout.tsx is your authoritative safety net.
//   2. Never rely on proxy alone for authorization — always check inside your
//      Server Functions / Convex mutations too.
//   3. Proxy runs in Node.js runtime (Next.js 16 default).
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ── Better-auth cookie names ──────────────────────────────────────────────
// better-auth stores the session in one of these cookies depending on version
// and configuration. We check both to be safe.
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token", // HTTPS / production variant
];

// ── Routes that should NOT be protected ───────────────────────────────────
// Anything not matched by the config.matcher below is skipped entirely.
// These are extra runtime guards for edge cases.
const PUBLIC_PREFIXES = [
  "/auth",
  "/api/auth",   // better-auth API handler at app/api/auth/[...all]/route.ts
  "/api",        // keep all other API routes open (add sub-paths to protect as needed)
];

function isPublic(pathname: string): boolean {
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function hasSession(request: NextRequest): boolean {
  return SESSION_COOKIE_NAMES.some((name) => {
    const cookie = request.cookies.get(name);
    // A valid session token is a non-empty string. We do NOT verify the JWT
    // here — that would require the secret and is too slow for proxy.
    return !!cookie?.value && cookie.value.length > 10;
  });
}

// ── Proxy function ─────────────────────────────────────────────────────────
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip public routes (auth pages, API, etc.)
  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  // At this point the matcher has already filtered to dashboard paths only.
  // If no session cookie → redirect to login, preserving the original URL
  // so the user lands back here after signing in.
  if (!hasSession(request)) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Session cookie present — let the request through.
  // The Convex JWT validation happens client-side in (dashboard)/layout.tsx.
  return NextResponse.next();
}

// ── Matcher ────────────────────────────────────────────────────────────────
// Only run proxy on routes that belong to the (dashboard) route group.
// Excludes:
//   - Next.js internals (_next/static, _next/image, _next/data)
//   - Favicon, manifest, robots, sitemap
//   - auth pages  (handled by isPublic() above as well)
//   - API routes  (handled by isPublic() above as well)
//
// Covers all dashboard sub-routes:
//   /dashboard         → app/dashboard/page.tsx (hub redirector)
//   /user/dashboard    → app/(dashboard)/user/dashboard/...
//   /driver/dashboard  → app/(dashboard)/driver/dashboard/...
//   /admin/dashboard   → app/(dashboard)/admin/dashboard/...
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/user/:path*",
    "/driver/:path*",
    "/admin/:path*",
  ],
};
