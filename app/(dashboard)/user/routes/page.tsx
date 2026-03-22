"use client";
/**
 * app/(dashboard)/user/routes/page.tsx
 *
 * FIX 1: Authenticated users access routes at /user/routes (inside the
 * dashboard shell with sidebar), NOT at /routes (public page without shell).
 *
 * This page renders the same RoutesClient but inside the dashboard layout.
 * Booking links go to /user/booking/[routeId] — also inside the dashboard.
 */
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import RoutesClient from "@/app/(public)/routes/RoutesClient";

export default function UserRoutesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      }
    >
      {/* RoutesClient already handles isAuthenticated internally */}
      <RoutesClient />
    </Suspense>
  );
}
