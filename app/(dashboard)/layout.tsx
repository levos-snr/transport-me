/**
 * app/(dashboard)/layout.tsx
 *
 * LOGOUT FIX:
 *   Wraps ALL dashboard children in <Authenticated> from convex/react.
 *
 *   Per Convex docs: wrap components that call useQuery in <Authenticated>
 *   so they only run when the Convex client has a valid token. When the user
 *   logs out, isAuthenticated → false, <Authenticated> unmounts all children,
 *   all useQuery subscriptions tear down — no more Unauthenticated errors.
 *
 *   <AuthLoading>     → spinner while Convex validates token on page load
 *   <Authenticated>   → renders the dashboard shell + page content
 *   <Unauthenticated> → client-side redirect to /auth/login (fallback;
 *                        the proxy middleware handles most cases)
 */

"use client";

import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { DashboardShell } from "@/components/dashboard/shell";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import React from "react";

function RedirectToLogin() {
  const router = useRouter();
  React.useEffect(() => {
    router.replace("/auth/login");
  }, [router]);
  return (
    <div className="flex h-screen items-center justify-center bg-background">
      <Loader2 className="size-5 text-muted-foreground animate-spin" />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AuthLoading>
        <div className="flex h-screen items-center justify-center bg-background">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      </AuthLoading>

      <Unauthenticated>
        <RedirectToLogin />
      </Unauthenticated>

      <Authenticated>
        <DashboardShell>{children}</DashboardShell>
      </Authenticated>
    </>
  );
}
