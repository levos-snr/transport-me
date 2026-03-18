"use client";
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function DashboardHubPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const profile = useQuery(api.users.getMyProfile, isAuthenticated ? {} : "skip");
  const syncMyProfile = useMutation(api.users.syncMyProfile);

  // Fire the sync mutation once when authenticated — handles backfill + ban-clear.
  // Safe to call on every mount; it's a no-op when nothing needs writing.
  React.useEffect(() => {
    if (isAuthenticated) syncMyProfile();
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (isLoading || profile === undefined) return;

    if (!profile || !profile.isOnboarded) {
      router.replace("/auth/onboarding");
      return;
    }

    if (profile.isBanned) {
      router.replace("/user/dashboard");
      return;
    }

    if (profile.accountType === "admin") {
      router.replace("/admin/dashboard");
    } else if (profile.accountType === "driver") {
      router.replace("/driver/dashboard");
    } else {
      router.replace("/user/dashboard");
    }
  }, [isLoading, profile, router]);

  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <Loader2 className="size-6 text-primary animate-spin" />
    </div>
  );
}
