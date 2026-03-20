// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: lib/auth-client.ts
// REPLACES:  existing lib/auth-client.ts
// WHY:       Added baseURL from env var — required for correct cross-origin
//            auth in production deployments (e.g. Vercel preview URLs).
//            adminClient() is intentionally NOT included — role management
//            is handled by Convex mutations in convex/admin.ts.
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { createAuthClient } from "better-auth/react";
import { convexClient } from "@convex-dev/better-auth/client/plugins";

export const authClient = createAuthClient({
  // In development this is empty (same-origin). In production it must match
  // NEXT_PUBLIC_SITE_URL exactly — e.g. "https://kuittravellers.co.ke"
  baseURL: process.env.NEXT_PUBLIC_SITE_URL,
  plugins: [
    convexClient(),
    // ❌ DO NOT add adminClient() — the server-side Better Auth admin plugin
    //    is not installed. All admin actions use Convex mutations instead.
  ],
});

// Re-export for convenient one-line imports across the app
export const {
  signIn,
  signUp,
  signOut,
  useSession,
  getSession,
  forgetPassword,
  resetPassword,
  changePassword,
} = authClient;
