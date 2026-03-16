/**
 * convex/auth.ts
 *
 * FIX: INVALID_ORIGIN 403 on production
 *
 * Root cause: SITE_URL was "http://localhost:3000" in the Convex env.
 * Better Auth's baseURL is used to validate the Origin header of every
 * incoming request. When the request comes from
 * https://transport-me.vercel.app, it doesn't match localhost → 403.
 *
 * Fix:
 *  1. SITE_URL on Convex must be set to the production URL:
 *       npx convex env set SITE_URL https://transport-me.vercel.app
 *  2. trustedOrigins explicitly lists ALL valid origins so the app works
 *     in both local dev AND production without env confusion.
 *  3. The list is built dynamically from env vars so no code change is
 *     needed when adding new environments (staging, preview, etc.).
 */

import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { components } from "./_generated/api";
import { DataModel } from "./_generated/dataModel";
import { query } from "./_generated/server";
import { betterAuth } from "better-auth/minimal";
import authConfig from "./auth.config";

const siteUrl = process.env.SITE_URL!;

export const authComponent = createClient<DataModel>(components.betterAuth);

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  // Build the trusted origins list dynamically.
  // Always include localhost for local dev + the canonical site URL.
  // Add NEXT_PUBLIC_SITE_URL as a fallback if it differs from SITE_URL.
  const trustedOrigins: string[] = [
    "http://localhost:3000",
    "http://localhost:3001",
    // Production / staging URLs from env
    siteUrl,
  ];

  // Also trust NEXT_PUBLIC_SITE_URL if set and different (e.g. Vercel preview)
  const publicSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (publicSiteUrl && !trustedOrigins.includes(publicSiteUrl)) {
    trustedOrigins.push(publicSiteUrl);
  }

  return betterAuth({
    baseURL: siteUrl,
    database: authComponent.adapter(ctx),

    // ── CRITICAL: list every origin that can send auth requests ──────────────
    // Without this, Better Auth rejects any request whose Origin header
    // doesn't exactly match baseURL — causing 403 INVALID_ORIGIN on
    // production deployments when SITE_URL was still localhost.
    trustedOrigins,

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 8,
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 10,
      storage: "memory",
    },
    plugins: [
      convex({
        authConfig,
        jwt: {
          expirationSeconds: 60 * 60,
          definePayload: ({
            user,
            session,
          }: {
            user: Record<string, unknown>;
            session: Record<string, unknown>;
          }) => ({
            name: user.name,
            email: user.email,
            role: (user as { role?: string }).role ?? "user",
            sessionId: session.id,
            iat: Math.floor(Date.now() / 1000),
          }),
        },
      }),
    ],
  });
};

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return identity;
  },
});
