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
      <div className="relative h-screen bg-background">
        <Header showAuth={false} />

        {/* Main content area with header offset */}
        <div className="flex h-[calc(100vh-64px)] mt-16">
          <aside className="hidden md:flex w-56 lg:w-64 flex-shrink-0 border-r border-sidebar-border bg-sidebar overflow-y-auto">
            <DashboardSidebar />
          </aside>

          <main className="flex-1 overflow-y-auto overflow-x-hidden">
            <div className="p-4 sm:p-6 lg:p-8">{children}</div>
          </main>
        </div>

        {/* Mobile menu - sidebar overlay */}
        <div className="md:hidden">
          <DashboardSidebar />
        </div>
      </div>
    </ConvexProvider>
  )
}
