"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { BookingsTable } from "@/components/dashboard/BookingsTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bookings, Routes, Users, TrendingUp } from "lucide-react";
import Link from "next/link";

function StaffDashboardContent() {
  const { user } = useUser();
  const bookings = useQuery(api.bookings.getAll, {});
  const routes = useQuery(api.routes.getAll, {});

  const stats = {
    totalBookings: bookings?.length || 0,
    pendingBookings: bookings?.filter((b) => b.status === "pending").length || 0,
    confirmedBookings: bookings?.filter((b) => b.status === "confirmed").length || 0,
    totalRoutes: routes?.length || 0,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-xl font-bold">
              Kitui Travellers - Staff Portal
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost">User View</Button>
              </Link>
              <Button variant="outline" onClick={() => window.location.href = "/sign-out"}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Staff Dashboard</h1>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Bookings"
            value={stats.totalBookings}
            icon={Bookings}
          />
          <StatsCard
            title="Pending"
            value={stats.pendingBookings}
            icon={Bookings}
            description="Awaiting confirmation"
          />
          <StatsCard
            title="Confirmed"
            value={stats.confirmedBookings}
            icon={TrendingUp}
            description="Active bookings"
          />
          <StatsCard
            title="Total Routes"
            value={stats.totalRoutes}
            icon={Routes}
            description="Active routes"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-2">
                <Link href="/staff/bookings">
                  <Button className="w-full justify-start">
                    <Bookings className="h-4 w-4 mr-2" />
                    Manage Bookings
                  </Button>
                </Link>
                <Link href="/staff/routes">
                  <Button className="w-full justify-start" variant="outline">
                    <Routes className="h-4 w-4 mr-2" />
                    Manage Routes
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              {bookings && bookings.length > 0 ? (
                <div className="space-y-2">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking._id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <div>
                        <p className="font-mono text-sm">{booking.bookingCode}</p>
                        <p className="text-xs text-gray-600">{booking.passengerName}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs ${
                        booking.status === "confirmed"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No recent bookings</p>
              )}
            </CardContent>
          </Card>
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

