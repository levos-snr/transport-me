// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: proxy.ts   (project root — same level as package.json)
// REPLACES:  middleware.ts  OR  any existing proxy.ts
// NOTE:      Next.js 16 uses proxy.ts. If you have middleware.ts, DELETE it
//            and use this file instead.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { NextResponse, type NextRequest } from "next/server";

// Paths that require an active session cookie
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/user",
  "/driver",
  "/admin",
  "/auth/onboarding",
  "/booking",
];

// Paths only accessible when NOT authenticated
const AUTH_ONLY_PATHS = ["/auth/login", "/auth/signup"];

// Static/API paths to skip entirely (no interception needed)
const BYPASS_PREFIXES = [
  "/_next",
  "/api",
  "/favicon",
  "/icon",
  "/og",
  "/screenshot",
  "/manifest",
  "/sw.js",
  "/robots.txt",
  "/sitemap.xml",
];

function hasSession(request: NextRequest): boolean {
  // Better Auth sets this cookie on successful sign-in.
  // JWT verification happens inside Convex — this is a fast edge-level presence check.
  return (
    !!request.cookies.get("better-auth.session_token") ||
    !!request.cookies.get("__Secure-better-auth.session_token")
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (BYPASS_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const authed = hasSession(request);

  // Redirect unauthenticated users away from protected routes
  if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))) {
    if (!authed) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Redirect authenticated users away from auth pages
  if (AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p))) {
    if (authed) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  const response = NextResponse.next();

  // Forward real client IP for Convex rate-limiting
  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  response.headers.set("x-client-ip", clientIp);

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|icon.*\\.png|og-image\\.png|apple-icon\\.png|sw\\.js|robots\\.txt|sitemap\\.xml|manifest\\.json).*)",
  ],
};
