// app/(public)/routes/page.tsx  OR  app/routes/page.tsx
// Kitui Travellers — Public Route Browser
// All data from Convex. Shows routes with live seat availability and avg rating.
// No auth required to browse; auth required to book.

import { Suspense } from "react";
import Link from "next/link";
import { Bus, Clock, MapPin, Star, ArrowRight, Search } from "lucide-react";
import RoutesClient from "./RoutesClient";



export const metadata = {
  title: "Routes | Kitui Travellers",
  description: "Browse available routes from Kitui to major towns across Kenya",
};

// The actual interactive component must be client for filtering
export default function RoutesPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-black text-primary text-lg" style={{ fontFamily: "var(--font-syne)" }}>
          Kitui Travellers
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="text-sm text-muted-foreground hover:text-foreground">Login</Link>
          <Link href="/auth/signup" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90">
            Sign Up
          </Link>
        </div>
      </nav>
      <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh]" />}>
        <RoutesClient />
      </Suspense>
    </div>
  );
}

// ── Client component in same file ─────────────────────────────
// (In Next.js App Router, a server component can render a client component
//  defined in the same file if we mark it separately.)
// Move this to app/routes/RoutesClient.tsx if needed.
