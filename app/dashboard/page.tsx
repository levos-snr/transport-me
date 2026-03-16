/**
 * app/dashboard/page.tsx
 * → URL: /dashboard
 *
 * This is a STANDALONE page outside the (dashboard) route group.
 * It runs server-side, reads the auth token, fetches the profile,
 * and redirects to the role-specific dashboard.
 *
 * After onboarding, the user is sent here → redirected to the right place.
 *
 * Route map:
 *   admin  → /admin/dashboard
 *   driver → /driver/dashboard
 *   user   → /user/dashboard
 *   no profile (new user) → /auth/onboarding
 *   not authenticated     → /auth/login
 */

import { redirect } from "next/navigation";
import { fetchAuthQuery } from "@/lib/auth-server";
import { api } from "@/convex/_generated/api";
import { headers } from "next/headers";

export default async function DashboardPage() {
  let profile: Awaited<
    ReturnType<typeof fetchAuthQuery<typeof api.users.getMyProfile>>
  > = null;

  try {
    profile = await fetchAuthQuery(
      api.users.getMyProfile,
      {},
      { headers: await headers() },
    );
  } catch {
    // Not authenticated or token fetch failed
    redirect("/auth/login");
  }

  if (!profile) {
    // Authenticated but no profile row yet → onboarding
    redirect("/auth/onboarding");
  }

  // Route by role
  if (profile.accountType === "admin") redirect("/admin/dashboard");
  if (profile.accountType === "driver") redirect("/driver/dashboard");

  // Default: regular traveller
  redirect("/user/dashboard");
}
