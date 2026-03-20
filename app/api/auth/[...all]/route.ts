// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: app/api/auth/[...all]/route.ts
// REPLACES:  existing app/api/auth/[...all]/route.ts
// NOTE:      The folder name is literally "[...all]" with square brackets.
//
// FIX:       Removed `export const dynamic` and `export const runtime`.
//            With cacheComponents: true in next.config.ts, route segment
//            config exports are not allowed — Next.js throws a build error:
//            "Route segment config X is not compatible with cacheComponents"
//
//            The nodejs runtime is the default for API routes anyway, so
//            removing the export changes nothing at runtime. Better Auth
//            still gets the full Node.js environment it needs.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { handler } from "@/lib/auth-server";

export const { GET, POST } = handler;

// Better Auth occasionally uses other HTTP methods via plugins
export const PUT    = POST;
export const PATCH  = POST;
export const DELETE = POST;

// ⚠️  DO NOT add `export const dynamic` or `export const runtime` here.
//     These route segment configs are incompatible with cacheComponents: true.
//     The Node.js runtime is the default for API routes — no override needed.
