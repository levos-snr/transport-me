/**
 * lib/auth-client.ts
 *
 * adminClient is REMOVED to match the server — we removed the admin plugin
 * from convex/auth.ts. The adminClient would try to call Better Auth admin
 * endpoints (ban, setRole, removeUser) that no longer exist on the server.
 *
 * Role management is handled by our own Convex mutations in convex/admin.ts.
 */

import { createAuthClient } from "better-auth/react";
import { convexClient } from "@convex-dev/better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [
    convexClient(),
    // ❌ DO NOT add: adminClient()
    // The server no longer has the admin plugin.
  ],
});

// Re-export commonly used hooks and utilities
export const { signIn, signUp, signOut, useSession, getSession } = authClient;
