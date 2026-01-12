"use client"

import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { ConvexProvider } from "convex/react"
import { convex } from "@/lib/convex"
import { EnhancedStatsCard } from "@/components/dashboard/EnhancedStatsCard"
import { ModernCard } from "@/components/dashboard/ModernCard"
import { Button } from "@/components/ui/button"
import { Calendar, Route, Users, TrendingUp, Shield, Settings, Database } from "lucide-react"
import Link from "next/link"
import { ViewSwitcher } from "@/components/admin/ViewSwitcher"

function AdminDashboardContent() {
  const bookings = useQuery(api.bookings.getAll, {})
  const routes = useQuery(api.routes.getAll, {})
  const staffUsers = useQuery(api.users.getByRole, { role: "staff" })
  const allUsers = useQuery(api.users.getByRole, { role: "user" })

  const stats = {
    totalCalendar: bookings?.length || 0,
    totalRevenue: bookings?.reduce((sum, b) => sum + (b.paymentStatus === "paid" ? b.amount : 0), 0) || 0,
    totalRoute: routes?.length || 0,
    totalUsers: allUsers?.length || 0,
    totalStaff: staffUsers?.length || 0,
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-7xl 2xl:max-w-[1920px]">
        {/* Header - improved responsive layout */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent break-words">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1 sm:mt-2 text-sm sm:text-base lg:text-lg">
              Manage your transport system
            </p>
          </div>
          <div className="flex-shrink-0">
            <ViewSwitcher />
          </div>
        </div>

        {/* Stats Grid - responsive 5-column grid that adapts to mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          <EnhancedStatsCard
            title="Total Bookings"
            value={stats.totalCalendar}
            icon={Calendar}
            gradient="from-blue-500 to-blue-600"
            iconBg="bg-blue-500/20"
            pattern="dots"
          />
          <EnhancedStatsCard
            title="Total Revenue"
            value={`KES ${(stats.totalRevenue / 1000).toFixed(0)}K`}
            icon={TrendingUp}
            description="From paid bookings"
            gradient="from-green-500 to-green-600"
            iconBg="bg-green-500/20"
            pattern="grid"
          />
          <EnhancedStatsCard
            title="Total Routes"
            value={stats.totalRoute}
            icon={Route}
            gradient="from-purple-500 to-purple-600"
            iconBg="bg-purple-500/20"
            pattern="waves"
          />
          <EnhancedStatsCard
            title="Total Users"
            value={stats.totalUsers}
            icon={Users}
            gradient="from-orange-500 to-orange-600"
            iconBg="bg-orange-500/20"
            pattern="dots"
          />
          <EnhancedStatsCard
            title="Staff Members"
            value={stats.totalStaff}
            icon={Shield}
            gradient="from-red-500 to-red-600"
            iconBg="bg-red-500/20"
            pattern="grid"
          />
        </div>

        {/* Quick Actions - improved 3-column responsive layout with consistent heights */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <ModernCard
            title="System Management"
            headerPattern="purple"
            action={<Settings className="h-5 w-5 text-white" />}
            className="h-full lg:min-h-[280px]"
          >
            <div className="flex flex-col gap-2">
              <Link href="/admin/staff">
                <Button className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Manage Staff
                </Button>
              </Link>
              <Link href="/admin/system">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Shield className="h-4 w-4 mr-2" />
                  System Settings
                </Button>
              </Link>
              <Link href="/admin/seed-routes">
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Database className="h-4 w-4 mr-2" />
                  Seed Routes
                </Button>
              </Link>
            </div>
          </ModernCard>

          <ModernCard
            title="Route Management"
            headerPattern="blue"
            action={<Route className="h-5 w-5 text-white" />}
            className="h-full lg:min-h-[280px]"
          >
            <Link href="/staff/routes">
              <Button className="w-full justify-start bg-transparent" variant="outline">
                <Route className="h-4 w-4 mr-2" />
                Manage Routes
              </Button>
            </Link>
          </ModernCard>

          <ModernCard
            title="Booking Management"
            headerPattern="green"
            action={<Calendar className="h-5 w-5 text-white" />}
            className="h-full lg:min-h-[280px]"
          >
            <Link href="/staff/bookings">
              <Button className="w-full justify-start bg-transparent" variant="outline">
                <Calendar className="h-4 w-4 mr-2" />
                View All Bookings
              </Button>
            </Link>
          </ModernCard>
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <ConvexProvider client={convex}>
      <AdminDashboardContent />
    </ConvexProvider>
  )
}
