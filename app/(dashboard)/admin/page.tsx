"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { EnhancedStatsCard } from "@/components/dashboard/EnhancedStatsCard";
import { ModernCard } from "@/components/dashboard/ModernCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Route, Users, TrendingUp, Shield, Settings, Database } from "lucide-react";
import Link from "next/link";
import { ViewSwitcher } from "@/components/admin/ViewSwitcher";

function AdminDashboardContent() {
  const bookings = useQuery(api.bookings.getAll, {});
  const routes = useQuery(api.routes.getAll, {});
  const staffUsers = useQuery(api.users.getByRole, { role: "staff" });
  const allUsers = useQuery(api.users.getByRole, { role: "user" });

  const stats = {
    totalCalendar: bookings?.length || 0,
    totalRevenue: bookings?.reduce((sum, b) => sum + (b.paymentStatus === "paid" ? b.amount : 0), 0) || 0,
    totalRoute: routes?.length || 0,
    totalUsers: allUsers?.length || 0,
    totalStaff: staffUsers?.length || 0,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">
              Manage your transport system
            </p>
          </div>
          <ViewSwitcher />
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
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

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4">
          <ModernCard
            title="System Management"
            headerPattern="purple"
            action={<Settings className="h-5 w-5 text-white" />}
          >
            <div className="flex flex-col gap-2">
              <Link href="/admin/staff">
                <Button className="w-full justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Manage Staff
                </Button>
              </Link>
              <Link href="/admin/system">
                <Button className="w-full justify-start" variant="outline">
                  <Shield className="h-4 w-4 mr-2" />
                  System Settings
                </Button>
              </Link>
              <Link href="/admin/seed-routes">
                <Button className="w-full justify-start" variant="outline">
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
          >
            <Link href="/staff/routes">
              <Button className="w-full justify-start" variant="outline">
                <Route className="h-4 w-4 mr-2" />
                Manage Routes
              </Button>
            </Link>
          </ModernCard>

          <ModernCard
            title="Booking Management"
            headerPattern="green"
            action={<Calendar className="h-5 w-5 text-white" />}
          >
            <Link href="/staff/bookings">
              <Button className="w-full justify-start" variant="outline">
                <Calendar className="h-4 w-4 mr-2" />
                View All Bookings
              </Button>
            </Link>
          </ModernCard>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <ConvexProvider client={convex}>
      <AdminDashboardContent />
    </ConvexProvider>
  );
}

