"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function BookingTrendsChart() {
  const trends = useQuery(api.analytics.getBookingTrends, { days: 30 });

  const chartData = trends?.map((trend: any) => ({
    date: new Date(trend.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    bookings: trend.count,
    revenue: trend.revenue,
  })) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Booking Trends</CardTitle>
        <CardDescription>Daily bookings and revenue</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="bookings" fill="#3b82f6" name="Bookings" />
            <Bar yAxisId="right" dataKey="revenue" fill="#10b981" name="Revenue (KES)" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

