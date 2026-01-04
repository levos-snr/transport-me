"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { BookingTrendsChart } from "@/components/dashboard/BookingTrendsChart";
import { PaymentMethodChart } from "@/components/dashboard/PaymentMethodChart";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { TrendingUp, Calendar, DollarSign, Users } from "lucide-react";


function AnalyticsContent() {
  const revenue = useQuery(api.analytics.getRevenue, {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  });
  const routePerformance = useQuery(api.analytics.getRoutePerformance, {});
  const userStats = useQuery(api.analytics.getUserStats, {});

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive analytics and insights
          </p>
        </div>
      </div>
      <div className="container mx-auto px-6 py-8">

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Revenue"
            value={`KES ${((revenue?.totalRevenue || 0) / 1000).toFixed(0)}K`}
            icon={DollarSign}
            description="Last 30 days"
          />
          <StatsCard
            title="Total Bookings"
            value={revenue?.totalBookings || 0}
            icon={Bookings}
            description="Last 30 days"
          />
          <StatsCard
            title="Avg Booking Value"
            value={`KES ${((revenue?.averageBookingValue || 0) / 1000).toFixed(1)}K`}
            icon={TrendingUp}
            description="Last 30 days"
          />
          <StatsCard
            title="Total Users"
            value={userStats?.totalUsers || 0}
            icon={Users}
            description="Registered users"
          />
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <RevenueChart days={30} />
          <BookingTrendsChart />
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <PaymentMethodChart />
          
          {/* Route Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Routes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {routePerformance?.slice(0, 5).map((route: any, index: number) => (
                  <div key={route.routeId} className="flex items-center justify-between p-3 bg-muted rounded">
                    <div>
                      <p className="font-medium">{route.route}</p>
                      <p className="text-sm text-muted-foreground">
                        {route.bookingCount} bookings • Rating: {route.averageRating.toFixed(1)}/5
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600 dark:text-green-400">
                        KES {route.revenue.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <ConvexProvider client={convex}>
      <AnalyticsContent />
    </ConvexProvider>
  );
}

