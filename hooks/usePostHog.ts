"use client";

import { useEffect } from "react";
import { useFeatureFlag, trackEvent, identifyUser, resetUser } from "@/lib/posthog";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

/**
 * Custom hook for PostHog feature flags
 */
export function usePostHogFeatureFlag(flagKey: string, defaultValue: boolean = false) {
  return useFeatureFlag(flagKey, defaultValue);
}

/**
 * Custom hook that automatically identifies users with PostHog
 * when they sign in and have profile data
 */
export function usePostHogUser() {
  const { user, isSignedIn, isLoaded } = useUser();
  const userProfile = useQuery(
    api.users.getByClerkId,
    user ? { clerkUserId: user.id } : "skip"
  );

  useEffect(() => {
    if (isSignedIn && user && userProfile) {
      identifyUser(user.id, {
        email: user.primaryEmailAddress?.emailAddress,
        name: userProfile.fullName || user.fullName,
        phone: userProfile.phone,
        role: userProfile.role,
        clerk_user_id: user.id,
      });
    }

    if (isLoaded && !isSignedIn) {
      resetUser();
    }
  }, [isSignedIn, isLoaded, user, userProfile]);

  return { user, userProfile, isSignedIn, isLoaded };
}

/**
 * Hook to track custom events easily
 */
export function usePostHogTracking() {
  return {
    trackEvent,
    identifyUser,
    resetUser,
  };
}

