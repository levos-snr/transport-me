"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Calendar } from "lucide-react";
import { useState } from "react";
import { format, subDays } from "date-fns";

function ReportsContent() {
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 7), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [reportType, setReportType] = useState("bookings");

  const revenue = useQuery(api.analytics.getRevenue, {
    startDate,
    endDate,
  });
  const bookings = useQuery(api.bookings.getAll, {});
  const routePerformance = useQuery(api.analytics.getRoutePerformance, {});

  const filteredBookings = bookings?.filter((booking) => {
    const bookingDate = new Date(booking.travelDate);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return bookingDate >= start && bookingDate <= end;
  });

  const handleExport = () => {
    // Export to CSV
    const headers = ["Booking Code", "Passenger", "Route", "Date", "Amount", "Status"];
    const rows = filteredBookings?.map((b) => [
      b.bookingCode,
      b.passengerName,
      `${b.routeId}`,
      b.travelDate,
      b.amount,
      b.status,
    ]) || [];

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bookings-report-${startDate}-to-${endDate}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="text-muted-foreground mt-1">
            Generate and export booking reports
          </p>
        </div>
      </div>
      <div className="container mx-auto px-6 py-8">

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Report Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Report Type</label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="w-full px-4 py-2 rounded-md border border-border bg-background text-foreground"
                >
                  <option value="bookings">Bookings</option>
                  <option value="revenue">Revenue</option>
                  <option value="routes">Route Performance</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Start Date</label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">End Date</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleExport} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Summary */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Total Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{filteredBookings?.length || 0}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                KES {(revenue?.totalRevenue || 0).toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Average Booking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                KES {((revenue?.averageBookingValue || 0) / 1000).toFixed(1)}K
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Bookings Table */}
        {reportType === "bookings" && (
          <Card>
            <CardHeader>
              <CardTitle>Bookings Report</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Booking Code</th>
                      <th className="text-left p-2">Passenger</th>
                      <th className="text-left p-2">Date</th>
                      <th className="text-left p-2">Amount</th>
                      <th className="text-left p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings?.map((booking) => (
                      <tr key={booking._id} className="border-b">
                        <td className="p-2 font-mono text-sm">{booking.bookingCode}</td>
                        <td className="p-2">{booking.passengerName}</td>
                        <td className="p-2">{booking.travelDate}</td>
                        <td className="p-2">KES {booking.amount.toLocaleString()}</td>
                        <td className="p-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            booking.status === "confirmed"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <ConvexProvider client={convex}>
      <ReportsContent />
    </ConvexProvider>
  );
}

