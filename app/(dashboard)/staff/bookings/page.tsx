"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CalendarTable } from "@/components/dashboard/CalendarTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Search, Download, X, Calendar as CalendarIcon } from "lucide-react";
import { useState, useMemo } from "react";
import { format, subDays } from "date-fns";
import type { Booking } from "@/types";
import type { Id } from "@/convex/_generated/dataModel";

function ManageCalendarContent() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [startDate, setStartDate] = useState(format(subDays(new Date(), 7), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  
  const bookings = useQuery(api.bookings.getAll, {});
  const routes = useQuery(api.routes.getAll, {});
  const updateStatus = useMutation(api.bookings.updateStatus);
  const cancelBooking = useMutation(api.bookings.cancel);

  const getRouteName = (routeId: Id<"routes">) => {
    const route = routes?.find((r) => r._id === routeId);
    return route ? `${route.origin} → ${route.destination}` : "Unknown Route";
  };

  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    
    let filtered = bookings;

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((b) => b.status === statusFilter);
    }

    // Date range filter
    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    filtered = filtered.filter((b) => {
      const bookingDate = new Date(b.travelDate);
      return bookingDate >= start && bookingDate <= end;
    });

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((b) =>
        b.bookingCode.toLowerCase().includes(query) ||
        b.passengerName.toLowerCase().includes(query) ||
        b.passengerPhone.includes(query) ||
        b.passengerEmail.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [bookings, statusFilter, searchQuery, startDate, endDate]);

  const handleViewBooking = (booking: Booking) => {
    setSelectedBooking(booking);
  };

  const handleExport = () => {
    const headers = ["Booking Code", "Passenger", "Phone", "Email", "Route", "Date", "Amount", "Status", "Payment Status"];
    const rows = filteredBookings.map((b) => [
      b.bookingCode,
      b.passengerName,
      b.passengerPhone,
      b.passengerEmail,
      getRouteName(b.routeId as Id<"routes">),
      b.travelDate,
      b.amount.toString(),
      b.status,
      b.paymentStatus,
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bookings-${startDate}-to-${endDate}.csv`;
    link.click();
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await cancelBooking({ bookingId: bookingId as any });
      alert("Booking cancelled successfully");
    } catch (error) {
      alert("Failed to cancel booking");
    }
  };

  const handleUpdateStatus = async (bookingId: string, newStatus: string) => {
    try {
      await updateStatus({
        bookingId: bookingId as any,
        status: newStatus as any,
      });
      alert("Status updated successfully");
    } catch (error) {
      alert("Failed to update status");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div>
            <h1 className="text-3xl font-bold">Booking Management</h1>
            <p className="text-muted-foreground mt-1">
              View and manage all bookings
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filters & Search</CardTitle>
            <CardDescription>Filter and search bookings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Booking code, name, phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </Select>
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
            </div>
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {filteredBookings.length} booking{filteredBookings.length !== 1 ? "s" : ""}
              </p>
              <Button onClick={handleExport} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Booking Detail Modal */}
        {selectedBooking && (
          <Card className="mb-6 border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Booking Details</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setSelectedBooking(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Booking Code</p>
                  <p className="font-mono font-semibold">{selectedBooking.bookingCode}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    selectedBooking.status === "confirmed"
                      ? "bg-green-100 text-green-800"
                      : selectedBooking.status === "pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-gray-100 text-gray-800"
                  }`}>
                    {selectedBooking.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Passenger Name</p>
                  <p className="font-semibold">{selectedBooking.passengerName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p>{selectedBooking.passengerPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p>{selectedBooking.passengerEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Route</p>
                  <p className="font-semibold">{getRouteName(selectedBooking.routeId as Id<"routes">)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Travel Date</p>
                  <p>{selectedBooking.travelDate}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="font-semibold">KES {selectedBooking.amount.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Payment Status</p>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    selectedBooking.paymentStatus === "paid"
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}>
                    {selectedBooking.paymentStatus}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Seat Number</p>
                  <p>{selectedBooking.seatNumber}</p>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Select
                  value={selectedBooking.status}
                  onChange={(e) => {
                    handleUpdateStatus(selectedBooking._id, e.target.value);
                    setSelectedBooking({ ...selectedBooking, status: e.target.value as any });
                  }}
                  className="w-48"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </Select>
                {selectedBooking.status !== "cancelled" && (
                  <Button
                    variant="destructive"
                    onClick={() => {
                      handleCancelBooking(selectedBooking._id);
                      setSelectedBooking(null);
                    }}
                  >
                    Cancel Booking
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Bookings Table */}
        {bookings && (
          <CalendarTable
            bookings={filteredBookings}
            onView={handleViewBooking}
            onCancel={handleCancelBooking}
            showActions={true}
          />
        )}
      </div>
    </div>
  );
}

export default function ManageCalendarPage() {
  return <ManageCalendarContent />;
}

