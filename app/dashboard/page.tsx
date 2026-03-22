// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: app/dashboard/page.tsx
// REPLACES:  existing app/dashboard/page.tsx
// PURPOSE:   Routing hub — redirects to the role-specific dashboard
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

"use client";

import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function DashboardHubPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const profile = useQuery(api.users.getMyProfile, isAuthenticated ? {} : "skip");
  const syncMyProfile = useMutation(api.users.syncMyProfile);

  // Fire sync on mount — backfills missing Convex data, idempotent
  React.useEffect(() => {
    if (isAuthenticated) syncMyProfile({}).catch(() => {});
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (authLoading || profile === undefined) return;

    if (!profile || !profile.isOnboarded) {
      router.replace("/auth/onboarding");
      return;
    }

    if (profile.isBanned) {
      router.replace("/user/dashboard");
      return;
    }

    switch (profile.accountType) {
      case "admin":
        router.replace("/admin/dashboard");
        break;
      case "driver":
        router.replace("/driver/dashboard");
        break;
      default:
        router.replace("/user/dashboard");
        break;
    }
  }, [authLoading, profile, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="size-6 text-primary animate-spin" />
        <p className="text-xs text-muted-foreground font-mono animate-pulse">
          Loading your dashboard…
        </p>
      </div>
    </div>
  );
}
