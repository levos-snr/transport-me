"use client";

import { ConvexProvider } from "convex/react";
import { convex } from "@/lib/convex";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useAuth as useAppAuth } from "@/hooks/useAuth";

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSignedIn, isLoaded } = useAuth();
  const { isStaff, isAdmin } = useAppAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
    } else if (isLoaded && isSignedIn && !isStaff && !isAdmin) {
      router.push("/dashboard");
    }
  }, [isLoaded, isSignedIn, isStaff, isAdmin, router]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isSignedIn || (!isStaff && !isAdmin)) {
    return null;
  }

  return (
    <ConvexProvider client={convex}>
      <div className="flex h-screen overflow-hidden bg-background">
        <DashboardSidebar />
        <div className="flex-1 flex flex-col overflow-hidden w-full md:w-auto">
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </ConvexProvider>
  );
}

