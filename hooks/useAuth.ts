"use client";

import { useUser, useAuth as useClerkAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export function useAuth() {
  const { user, isSignedIn, isLoaded } = useUser();
  const clerkAuth = useClerkAuth();
  const userProfile = useQuery(
    api.users.getByClerkId,
    user ? { clerkUserId: user.id } : "skip"
  );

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

