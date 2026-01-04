"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Eye, X } from "lucide-react";
import { useState } from "react";
import type { Booking } from "@/types";

interface BookingsTableProps {
  bookings: Booking[];
  onView?: (booking: Booking) => void;
  onCancel?: (bookingId: string) => void;
  showActions?: boolean;
}

export function BookingsTable({ bookings, onView, onCancel, showActions = true }: BookingsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBookings = bookings.filter((booking) => {
    const search = searchTerm.toLowerCase();
    return (
      booking.bookingCode.toLowerCase().includes(search) ||
      booking.passengerName.toLowerCase().includes(search) ||
      booking.passengerPhone.includes(search) ||
      booking.passengerEmail.toLowerCase().includes(search)
    );
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Bookings</CardTitle>
          <div className="w-64">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Booking Code</th>
                <th className="text-left p-2">Passenger</th>
                <th className="text-left p-2">Phone</th>
                <th className="text-left p-2">Travel Date</th>
                <th className="text-left p-2">Amount</th>
                <th className="text-left p-2">Status</th>
                {showActions && <th className="text-left p-2">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={showActions ? 7 : 6} className="text-center p-8 text-muted-foreground">
                    No bookings found
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr key={booking._id} className="border-b border-border hover:bg-accent/50">
                    <td className="p-2 font-mono text-sm text-foreground">{booking.bookingCode}</td>
                    <td className="p-2 text-foreground">{booking.passengerName}</td>
                    <td className="p-2 text-foreground">{booking.passengerPhone}</td>
                    <td className="p-2 text-foreground">{booking.travelDate}</td>
                    <td className="p-2 text-foreground">KES {booking.amount.toLocaleString()}</td>
                    <td className="p-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        booking.status === "confirmed"
                          ? "bg-primary/20 text-primary"
                          : booking.status === "pending"
                          ? "bg-accent text-accent-foreground"
                          : booking.status === "cancelled"
                          ? "bg-destructive/20 text-destructive"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    {showActions && (
                      <td className="p-2">
                        <div className="flex gap-2">
                          {onView && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onView(booking)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          )}
                          {onCancel && booking.status !== "cancelled" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onCancel(booking._id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export { BookingsTable as CalendarTable };
