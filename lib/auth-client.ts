/**
 * lib/auth-client.ts
 *
 * ADDED: anonymousClient() — exposes authClient.signIn.anonymous()
 */
import { createAuthClient } from "better-auth/react";
import { convexClient } from "@convex-dev/better-auth/client/plugins";
import { twoFactorClient, anonymousClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_SITE_URL,
  plugins: [
    convexClient(),
    twoFactorClient(),
    anonymousClient(), // enables authClient.signIn.anonymous()
  ],
});

export const { signIn, signUp, signOut, useSession, getSession, resetPassword, changePassword } =
  authClient;
