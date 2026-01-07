"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { EnhancedStatsCard } from "@/components/dashboard/EnhancedStatsCard";
import { ModernCard } from "@/components/dashboard/ModernCard";
import { CalendarTable } from "@/components/dashboard/CalendarTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Route, Users, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";

function StaffDashboardContent() {
  const { user } = useUser();
  const bookings = useQuery(api.bookings.getAll, {});
  const routes = useQuery(api.routes.getAll, {});

  const stats = {
    totalCalendar: bookings?.length || 0,
    pendingCalendar: bookings?.filter((b) => b.status === "pending").length || 0,
    confirmedCalendar: bookings?.filter((b) => b.status === "confirmed").length || 0,
    totalRoute: routes?.length || 0,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Staff Dashboard
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Manage bookings and routes
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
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

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <ModernCard
            title="Quick Actions"
            headerPattern="blue"
            action={<Calendar className="h-5 w-5 text-white" />}
          >
            <div className="flex flex-col gap-2">
              <Link href="/staff/bookings">
                <Button className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Manage Bookings
                </Button>
              </Link>
              <Link href="/staff/routes">
                <Button className="w-full justify-start" variant="outline">
                  <Route className="h-4 w-4 mr-2" />
                  Manage Routes
                </Button>
              </Link>
            </div>
          </ModernCard>

          <ModernCard
            title="Recent Bookings"
            headerPattern="green"
            action={<TrendingUp className="h-5 w-5 text-white" />}
          >
            {bookings && bookings.length > 0 ? (
              <div className="space-y-2">
                {bookings.slice(0, 5).map((booking) => (
                  <div key={booking._id} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <div>
                      <p className="font-mono text-sm font-semibold">{booking.bookingCode}</p>
                      <p className="text-xs text-muted-foreground">{booking.passengerName}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      booking.status === "confirmed"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm text-center py-4">No recent bookings</p>
            )}
          </ModernCard>
        </div>
      </div>
    </div>
  );
}

export default function StaffDashboardPage() {
  return (
    <ConvexProvider client={convex}>
      <StaffDashboardContent />
    </ConvexProvider>
  );
}

