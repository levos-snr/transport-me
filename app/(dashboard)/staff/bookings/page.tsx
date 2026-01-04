"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { CalendarTable } from "@/components/dashboard/CalendarTable";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Booking } from "@/types";

function ManageCalendarContent() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const bookings = useQuery(
    api.bookings.getAll,
    statusFilter !== "all" ? { status: statusFilter as any } : {}
  );
  const updateStatus = useMutation(api.bookings.updateStatus);
  const cancelBooking = useMutation(api.bookings.cancel);

  const handleViewBooking = (booking: Booking) => {
    // Show booking details modal or navigate to details page
    alert(`Booking Details:\nCode: ${booking.bookingCode}\nPassenger: ${booking.passengerName}\nStatus: ${booking.status}`);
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
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/staff">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Manage Calendar</h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filter Calendar</CardTitle>
            <CardDescription>Filter bookings by status</CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-64"
            >
              <option value="all">All Calendar</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </Select>
          </CardContent>
        </Card>

        {bookings && (
          <CalendarTable
            bookings={bookings}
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
  return (
    <ConvexProvider client={convex}>
      <ManageCalendarContent />
    </ConvexProvider>
  );
}

