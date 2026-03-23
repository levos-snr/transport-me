/**
 * convex/convex.config.ts
 *
 * ADDED: @convex-dev/rate-limiter component for persistent, transactional
 * auth rate limiting. Unlike Better Auth's in-memory rate limiting (which
 * resets on cold starts), this is stored in Convex and survives restarts.
 *
 * Install: npm install @convex-dev/rate-limiter
 */
import { defineApp } from "convex/server";
import betterAuth from "@convex-dev/better-auth/convex.config";
import rateLimiter from "@convex-dev/rate-limiter/convex.config.js";

const app = defineApp() as ReturnType<typeof defineApp>;
app.use(betterAuth);
app.use(rateLimiter);

export default app;
