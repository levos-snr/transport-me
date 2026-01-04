"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { format, subDays } from "date-fns";

interface RevenueChartProps {
  days?: number;
}

export function RevenueChart({ days = 30 }: RevenueChartProps) {
  const startDate = format(subDays(new Date(), days), "yyyy-MM-dd");
  const endDate = format(new Date(), "yyyy-MM-dd");
  
  const revenueData = useQuery(api.analytics.getRevenue, {
    startDate,
    endDate,
    groupBy: "day",
  });

  // Group bookings by date for chart
  const dailyRevenue: Record<string, number> = {};
  revenueData?.bookings?.forEach((booking: any) => {
    const date = format(new Date(booking.travelDate), "MMM dd");
    dailyRevenue[date] = (dailyRevenue[date] || 0) + booking.amount;
  });

  const chartData = Object.entries(dailyRevenue).map(([date, revenue]) => ({
    date,
    revenue,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Revenue Trend</CardTitle>
        <CardDescription>Revenue over the last {days} days</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#2563eb"
              strokeWidth={2}
              name="Revenue (KES)"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

