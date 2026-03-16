/**
 * convex/http.ts
 *
 * Convex HTTP router — registers Better Auth's authentication endpoints
 * (sign-in, sign-up, session refresh, etc.) as Convex HTTP actions.
 *
 * The M-Pesa Daraja callback is NOT handled here.
 * It is a Next.js API route at:  app/api/mpesa/callback/route.ts
 *
 * Why keep them separate?
 *  - Convex HTTP actions run in the V8 isolate (no Node built-ins).
 *  - The callback route calls a Convex mutation via ConvexHttpClient,
 *    which is simpler and already works end-to-end.
 *  - Better Auth needs its own separate routing surface here.
 */

import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./auth";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

export default http;
