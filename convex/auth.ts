/**
 * convex/auth.ts
 *
 * !! IMPORTANT: The `admin` plugin from `better-auth/plugins` is REMOVED.
 *
 * Why: The @convex-dev/better-auth component has a FIXED internal schema
 * compiled at build time. It does NOT include `role` and `banned` fields
 * in the user model. The Better Auth admin plugin tries to write these
 * fields on every user creation, causing errors.
 *
 * Fix: remove admin plugin here. Role management is handled by the
 * `userProfiles.accountType` field in our own schema, and ban management
 * is handled by `userProfiles.isBanned`.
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
  return betterAuth({
    baseURL: siteUrl,
    database: authComponent.adapter(ctx),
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
