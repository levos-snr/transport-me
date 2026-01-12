"use client"

import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { ConvexProvider } from "convex/react"
import { convex } from "@/lib/convex"
import { EnhancedStatsCard } from "@/components/dashboard/EnhancedStatsCard"
import { ModernCard } from "@/components/dashboard/ModernCard"
import { Button } from "@/components/ui/button"
import { Calendar, Route, Users, TrendingUp, Shield, Settings, Database, Sparkles, ArrowRight } from "lucide-react"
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
    <div className="bg-gradient-to-b from-background via-background to-accent/5 min-h-screen w-full">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute top-20 -left-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        ></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-7xl 2xl:max-w-[1920px] relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 sm:gap-8 mb-8 sm:mb-12 lg:mb-16">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <div className="p-2 bg-primary/20 rounded-lg">
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              </div>
              <span className="text-xs sm:text-sm font-semibold text-primary uppercase tracking-wider">
                System Control
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent mb-2 sm:mb-3 leading-tight">
              Admin Dashboard
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
              Manage your transport system, track revenue, and control all operations seamlessly.
            </p>
          </div>
          <div className="flex-shrink-0">
            <ViewSwitcher />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5 lg:gap-6 mb-10 sm:mb-14 lg:mb-16">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          <ModernCard
            title="System Management"
            description="Control and configure system settings"
            headerPattern="purple"
            action={<Settings className="h-5 w-5 text-white" />}
            className="h-full min-h-[300px] flex flex-col"
          >
            <div className="flex flex-col gap-2 flex-1 justify-center">
              <Link href="/admin/staff">
                <Button className="w-full justify-between group hover:bg-primary/90">
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Manage Staff
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
              </Link>
              <Link href="/admin/system">
                <Button className="w-full justify-between bg-transparent hover:bg-muted/50 group" variant="outline">
                  <span className="flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    System Settings
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
              </Link>
              <Link href="/admin/seed-routes">
                <Button className="w-full justify-between bg-transparent hover:bg-muted/50 group" variant="outline">
                  <span className="flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Seed Routes
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
              </Link>
            </div>
          </ModernCard>

          <ModernCard
            title="Route Management"
            description="Manage all active routes"
            headerPattern="blue"
            action={<Route className="h-5 w-5 text-white" />}
            className="h-full min-h-[300px] flex flex-col"
          >
            <div className="flex-1 flex flex-col justify-center">
              <Link href="/staff/routes">
                <Button className="w-full justify-between group hover:bg-primary/90">
                  <span className="flex items-center gap-2">
                    <Route className="h-4 w-4" />
                    Manage Routes
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
              </Link>
            </div>
          </ModernCard>

          <ModernCard
            title="Booking Management"
            description="Monitor all bookings"
            headerPattern="green"
            action={<Calendar className="h-5 w-5 text-white" />}
            className="h-full min-h-[300px] flex flex-col"
          >
            <div className="flex-1 flex flex-col justify-center">
              <Link href="/staff/bookings">
                <Button className="w-full justify-between group hover:bg-primary/90">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    View All Bookings
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
              </Link>
            </div>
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
