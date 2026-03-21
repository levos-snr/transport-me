"use client";

/**
 * hooks/use-auth.ts
 *
 * Custom hook for auth state and utilities in client components
 */

import { useSession } from "@/lib/auth-client";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";




/**
 * useAuth - Hook for authenticated components
 *
 * Provides:
 * - session: Better Auth session data
 * - profile: User profile from Convex (only fetched when authenticated)
 * - isLoading: True while session is resolving
 * - isAuthenticated: True if user is logged in
 * - isAdmin: True if user is an admin
 * - isDriver: True if user is a driver
 *
 * Example:
 * ```tsx
 * const { session, profile, isAdmin } = useAuth();
 * if (!session) return <Redirect to="/auth/login" />;
 * ```
 */
export function useAuth() {
  const { data: session, isPending: sessionLoading } = useSession();
  
  // Only fetch profile when we have a session
  const profile = useQuery(
    api.users.getMyProfile,
    sessionLoading || !session?.user ? "skip" : {},
  );

  const isLoading = sessionLoading || profile === undefined;
  const isAuthenticated = Boolean(session?.user);
  const isAdmin = profile?.accountType === "admin";
  const isDriver = profile?.accountType === "driver";

  return {
    session: session?.user || null,
    profile: profile || null,
    isLoading,
    isAuthenticated,
    isAdmin,
    isDriver,
  };
}

/**
 * useProtected - Hook to protect pages (redirects if not authenticated)
 *
 * Usage: Use in a client component inside a page
 * ```tsx
 * export default function ProtectedPage() {
 *   const { isAuthenticated, isLoading } = useProtected();
 *   if (isLoading) return <LoadingSpinner />;
 *   return <YourContent />;
 * }
 * ```
 */
export function useProtected() {
  const router = useRouter();
  const { session, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !session) {
      router?.push("/auth/login?from=" + window.location.pathname);
    }
  }, [isLoading, session, router]);

  return { isLoading, isAuthenticated: Boolean(session) };
}
