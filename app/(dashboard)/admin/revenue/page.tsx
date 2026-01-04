"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Calendar, DollarSign, TrendingUp } from "lucide-react";
import { useState } from "react";
import { format, subDays } from "date-fns";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { StatsCard } from "@/components/dashboard/StatsCard";

function RevenueContent() {
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 30), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
  
  const revenue = useQuery(api.analytics.getRevenue, {
    startDate,
    endDate,
  });
  const bookings = useQuery(api.bookings.getAll, {});

  const filteredCalendar = bookings?.filter((booking) => {
    const bookingDate = new Date(booking.createdAt);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return bookingDate >= start && bookingDate <= end && booking.paymentStatus === "paid";
  }) || [];

  const totalRevenue = filteredCalendar.reduce((sum, b) => sum + b.amount, 0);
  const averageBooking = filteredCalendar.length > 0 ? totalRevenue / filteredCalendar.length : 0;

  const handleExport = () => {
    const headers = ["Date", "Booking Code", "Amount", "Payment Method"];
    const rows = filteredCalendar.map((b) => [
      new Date(b.createdAt).toLocaleDateString(),
      b.bookingCode,
      b.amount,
      b.paymentMethod || "N/A",
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `revenue-report-${startDate}-to-${endDate}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Revenue Dashboard</h1>
              <p className="text-muted-foreground mt-1">
                Track revenue and financial performance
              </p>
            </div>
            <Button onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Date Range Filter */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Date Range</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <span>to</span>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <StatsCard
            title="Total Revenue"
            value={`KES ${totalRevenue.toLocaleString()}`}
            icon={DollarSign}
            description={`${filteredCalendar.length} paid bookings`}
            trend="+12%"
            color="text-green-600 dark:text-green-400"
          />
          <StatsCard
            title="Average Booking"
            value={`KES ${averageBooking.toLocaleString()}`}
            icon={TrendingUp}
            description="Per booking"
            trend="+5%"
            color="text-blue-600 dark:text-blue-400"
          />
          <StatsCard
            title="Total Transactions"
            value={filteredCalendar.length}
            icon={Calendar}
            description="Paid bookings"
            trend="+8%"
            color="text-purple-600 dark:text-purple-400"
          />
        </div>

        {/* Revenue Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart days={30} />
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Date</th>
                    <th className="text-left p-3">Booking Code</th>
                    <th className="text-left p-3">Amount</th>
                    <th className="text-left p-3">Payment Method</th>
                    <th className="text-left p-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCalendar.slice(0, 20).map((booking) => (
                    <tr key={booking._id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm">
                        {format(new Date(booking.createdAt), "MMM dd, yyyy")}
                      </td>
                      <td className="p-3 font-mono text-sm">{booking.bookingCode}</td>
                      <td className="p-3 font-semibold">KES {booking.amount.toLocaleString()}</td>
                      <td className="p-3 text-sm">{booking.paymentMethod || "N/A"}</td>
                      <td className="p-3">
                        <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                          Paid
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function RevenuePage() {
  return (
    <ConvexProvider client={convex}>
      <RevenueContent />
    </ConvexProvider>
  );
}

