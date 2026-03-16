/**
 * app/api/auth/[...all]/route.ts
 *
 * Catch-all handler that proxies every /api/auth/* request to the
 * Better Auth component running in Convex.
 *
 * Required exports: GET, POST, PUT, PATCH, DELETE
 * (Better Auth uses GET + POST; PUT/PATCH/DELETE added for safety)
 */

import { handler } from "@/lib/auth-server";

export const { GET, POST } = handler;

// Better Auth occasionally uses other HTTP methods via plugins
export const PUT = POST;
export const PATCH = POST;
export const DELETE = POST;

// Disable Next.js body parsing – Better Auth handles its own body
export const dynamic = "force-dynamic";
