"use client"

import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useUser } from "@clerk/nextjs"
import { ConvexProvider } from "convex/react"
import { convex } from "@/lib/convex"
import { EnhancedStatsCard } from "@/components/dashboard/EnhancedStatsCard"
import { ModernCard } from "@/components/dashboard/ModernCard"
import { Button } from "@/components/ui/button"
import { Calendar, Route, TrendingUp, Clock, Sparkles, ArrowRight } from "lucide-react"
import Link from "next/link"

function StaffDashboardContent() {
  const { user } = useUser()
  const bookings = useQuery(api.bookings.getAll, {})
  const routes = useQuery(api.routes.getAll, {})

  const stats = {
    totalCalendar: bookings?.length || 0,
    pendingCalendar: bookings?.filter((b) => b.status === "pending").length || 0,
    confirmedCalendar: bookings?.filter((b) => b.status === "confirmed").length || 0,
    totalRoute: routes?.length || 0,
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
        <div className="mb-8 sm:mb-12 lg:mb-16">
          <div className="flex items-center gap-2 mb-3 sm:mb-4">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-primary uppercase tracking-wider">
              Operations Control
            </span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent mb-2 sm:mb-3 leading-tight">
            Staff Dashboard
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
            Manage bookings, routes, and track real-time operations for seamless service delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mb-10 sm:mb-14 lg:mb-16">
          <EnhancedStatsCard
            title="Total Bookings"
            value={stats.totalCalendar}
            icon={Calendar}
            gradient="from-blue-500 to-blue-600"
            iconBg="bg-blue-500/20"
            pattern="dots"
          />
          <EnhancedStatsCard
            title="Pending"
            value={stats.pendingCalendar}
            icon={Clock}
            description="Awaiting confirmation"
            gradient="from-yellow-500 to-yellow-600"
            iconBg="bg-yellow-500/20"
            pattern="grid"
          />
          <EnhancedStatsCard
            title="Confirmed"
            value={stats.confirmedCalendar}
            icon={TrendingUp}
            description="Active bookings"
            gradient="from-green-500 to-green-600"
            iconBg="bg-green-500/20"
            pattern="waves"
          />
          <EnhancedStatsCard
            title="Total Routes"
            value={stats.totalRoute}
            icon={Route}
            description="Active routes"
            gradient="from-purple-500 to-purple-600"
            iconBg="bg-purple-500/20"
            pattern="dots"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          <ModernCard
            title="Quick Actions"
            description="Fast access to main operations"
            headerPattern="blue"
            action={<Calendar className="h-5 w-5 text-white" />}
            className="h-full min-h-[320px] flex flex-col"
          >
            <div className="flex flex-col gap-2 flex-1 justify-center">
              <Link href="/staff/bookings">
                <Button className="w-full justify-between group hover:bg-primary/90">
                  <span className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Manage Bookings
                  </span>
                  <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Button>
              </Link>
              <Link href="/staff/routes">
                <Button className="w-full justify-between bg-transparent hover:bg-muted/50 group" variant="outline">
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
            title="Recent Bookings"
            description="Latest activity overview"
            headerPattern="green"
            action={<TrendingUp className="h-5 w-5 text-white" />}
            className="h-full min-h-[320px] flex flex-col"
          >
            {bookings && bookings.length > 0 ? (
              <div className="space-y-2 flex-1">
                {bookings.slice(0, 5).map((booking) => (
                  <div
                    key={booking._id}
                    className="flex justify-between items-center p-3 bg-muted/30 hover:bg-muted/50 rounded-lg transition-colors border border-border/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-sm font-semibold truncate">{booking.bookingCode}</p>
                      <p className="text-xs text-muted-foreground truncate">{booking.passengerName}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ml-2 ${
                        booking.status === "confirmed"
                          ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-8 flex-1 flex items-center justify-center">
                No recent bookings
              </p>
            )}
          </ModernCard>
        </div>
      </div>
    </div>
  )
}

export default function StaffDashboardPage() {
  return (
    <ConvexProvider client={convex}>
      <StaffDashboardContent />
    </ConvexProvider>
  )
}
