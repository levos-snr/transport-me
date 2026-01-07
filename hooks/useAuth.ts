"use client";

import { useUser, useAuth as useClerkAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useRef } from "react";
import { identifyUser, resetUser } from "@/lib/posthog";

export function useAuth() {
  const { user, isSignedIn, isLoaded } = useUser();
  const clerkAuth = useClerkAuth();
  const userProfile = useQuery(
    api.users.getByClerkId,
    user ? { clerkUserId: user.id } : "skip"
  );
  const lastIdentifiedUserId = useRef<string | null>(null);

  // PostHog: Identify user when signed in and profile is loaded
  useEffect(() => {
    if (isSignedIn && user && userProfile && lastIdentifiedUserId.current !== user.id) {
      lastIdentifiedUserId.current = user.id;
      identifyUser(user.id, {
        email: user.primaryEmailAddress?.emailAddress,
        name: userProfile.fullName || user.fullName,
        phone: userProfile.phone,
        role: userProfile.role,
        clerk_user_id: user.id,
      });
    }

    // PostHog: Reset when user signs out
    if (isLoaded && !isSignedIn && lastIdentifiedUserId.current !== null) {
      lastIdentifiedUserId.current = null;
      resetUser();
    }
  }, [isSignedIn, isLoaded, user, userProfile]);

  return {
    user,
    isSignedIn,
    isLoaded,
    userProfile,
    role: userProfile?.role || "user",
    isAdmin: userProfile?.role === "admin",
    isStaff: userProfile?.role === "staff" || userProfile?.role === "admin",
    isUser: userProfile?.role === "user" || !userProfile,
    ...clerkAuth,
  };
}
