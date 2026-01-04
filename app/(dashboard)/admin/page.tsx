"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bookings, Routes, Users, TrendingUp, Shield } from "lucide-react";
import Link from "next/link";

function AdminDashboardContent() {
  const bookings = useQuery(api.bookings.getAll, {});
  const routes = useQuery(api.routes.getAll, {});
  const staffUsers = useQuery(api.users.getByRole, { role: "staff" });
  const allUsers = useQuery(api.users.getByRole, { role: "user" });

  const stats = {
    totalBookings: bookings?.length || 0,
    totalRevenue: bookings?.reduce((sum, b) => sum + (b.paymentStatus === "paid" ? b.amount : 0), 0) || 0,
    totalRoutes: routes?.length || 0,
    totalUsers: allUsers?.length || 0,
    totalStaff: staffUsers?.length || 0,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-xl font-bold">
              Kitui Travellers - Admin Portal
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/staff">
                <Button variant="ghost">Staff View</Button>
              </Link>
              <Button variant="outline" onClick={() => window.location.href = "/sign-out"}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        {/* Stats */}
        <div className="grid md:grid-cols-5 gap-4 mb-8">
          <StatsCard
            title="Total Bookings"
            value={stats.totalBookings}
            icon={Bookings}
          />
          <StatsCard
            title="Total Revenue"
            value={`KES ${(stats.totalRevenue / 1000).toFixed(0)}K`}
            icon={TrendingUp}
            description="From paid bookings"
          />
          <StatsCard
            title="Total Routes"
            value={stats.totalRoutes}
            icon={Routes}
          />
          <StatsCard
            title="Total Users"
            value={stats.totalUsers}
            icon={Users}
          />
          <StatsCard
            title="Staff Members"
            value={stats.totalStaff}
            icon={Shield}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>System Management</CardTitle>
            </CardHeader>
            <CardContent>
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
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Route Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Link href="/staff/routes">
                <Button className="w-full justify-start" variant="outline">
                  <Routes className="h-4 w-4 mr-2" />
                  Manage Routes
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Booking Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Link href="/staff/bookings">
                <Button className="w-full justify-start" variant="outline">
                  <Bookings className="h-4 w-4 mr-2" />
                  View All Bookings
                </Button>
              </Link>
            </CardContent>
          </Card>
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

