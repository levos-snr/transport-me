"use client"

import type React from "react"

import { ConvexProvider } from "convex/react"
import { convex } from "@/lib/convex"
import { useAuth } from "@clerk/nextjs"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar"
import { useAuth as useAppAuth } from "@/hooks/useAuth"
import { Header } from "@/components/layout/Header"

export default function StaffLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isSignedIn, isLoaded } = useAuth()
  const { isStaff, isAdmin } = useAppAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in")
    } else if (isLoaded && isSignedIn && !isStaff && !isAdmin) {
      router.push("/dashboard")
    }
  }, [isLoaded, isSignedIn, isStaff, isAdmin, router])

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isSignedIn || (!isStaff && !isAdmin)) {
    return null
  }

  return (
    <ConvexProvider client={convex}>
      <div className="flex flex-col h-screen">
        <Header showAuth={false} />

        <div className="flex flex-1 overflow-hidden">
          {/* Fixed Sidebar - doesn't scroll */}
          <div className="hidden md:block flex-shrink-0 overflow-y-auto bg-sidebar border-r border-sidebar-border">
            <DashboardSidebar />
          </div>

          {/* Mobile Sidebar - overlay */}
          <div className="md:hidden">
            <DashboardSidebar />
          </div>

          {/* Scrollable Content Area - only this scrolls */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden">
            <div className="p-4 sm:p-6 lg:p-8">{children}</div>
          </main>
        </div>
      </div>
    </ConvexProvider>
  )
}
