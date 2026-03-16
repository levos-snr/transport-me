/**
 * app/dashboard/page.tsx
 *
 * Server-side hub: reads auth, fetches profile, routes to the right dashboard.
 *
 * FIX for the loop: we catch the case where `fetchAuthQuery` throws because
 * the session cookie exists but the Convex token hasn't been refreshed yet
 * (race after signup). In that case we redirect to /auth/login so the user
 * can re-authenticate cleanly rather than bouncing to /auth/onboarding.
 *
 * The real loop was:
 *  1. User signs up → redirected to /auth/onboarding
 *  2. Onboarding form submits → completeOnboarding mutation runs
 *  3. Page redirects to /dashboard
 *  4. /dashboard calls fetchAuthQuery(getMyProfile) — profile is null or
 *     the write hasn't propagated yet → redirects to /auth/onboarding
 *  5. Onboarding page sees isOnboarded=false → shows form again → loop
 *
 * Solution: do NOT redirect to /auth/onboarding from this server page.
 * Instead redirect to a client page (/auth/onboarding) that waits for
 * Convex real-time data to confirm the profile state before rendering.
 * The onboarding page already handles this (useQuery with live subscription).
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
    // Not authenticated or Convex token not yet valid → go to login
    redirect("/auth/login");
  }

  // No profile row yet → send to onboarding (client page with live subscription)
  if (!profile) {
    redirect("/auth/onboarding");
  }

  // Profile exists but onboarding not complete → onboarding
  // (handles race where completeOnboarding ran but isOnboarded=false somehow)
  if (!profile.isOnboarded) {
    redirect("/auth/onboarding");
  }

  // Route by role
  if (profile.accountType === "admin")  redirect("/admin/dashboard");
  if (profile.accountType === "driver") redirect("/driver/dashboard");

  redirect("/user/dashboard");
}
