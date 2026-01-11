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
      <Header showAuth={false} />

      <div className="flex h-[calc(100vh-var(--header-height,64px))] bg-background">
        {/* Fixed Sidebar */}
        <div className="hidden md:block md:w-56 lg:w-64 flex-shrink-0 h-full overflow-y-auto fixed left-0 top-16 md:top-20 z-40">
          <DashboardSidebar />
        </div>

        {/* Mobile Sidebar - overlaid */}
        <div className="md:hidden">
          <DashboardSidebar />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col w-full md:ml-56 lg:ml-64">
          {/* Scrollable Content Area */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden w-full pb-8">{children}</main>
        </div>
      </div>
    </ConvexProvider>
  )
}
