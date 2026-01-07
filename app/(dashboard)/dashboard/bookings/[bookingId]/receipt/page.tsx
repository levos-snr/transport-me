"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { use } from "react";
import { ReceiptView } from "@/components/booking/ReceiptView";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Id } from "@/convex/_generated/dataModel";

function ReceiptPageContent({ bookingId }: { bookingId: string }) {
  const booking = useQuery(api.bookings.getById, { bookingId: bookingId as Id<"bookings"> });
  const route = useQuery(
    api.routes.getById,
    booking?.routeId ? { routeId: booking.routeId } : "skip"
  );
  const schedule = useQuery(
    api.schedules.getById,
    booking?.scheduleId ? { scheduleId: booking.scheduleId } : "skip"
  );
  const payments = useQuery(
    api.payments.getByBooking,
    booking?._id ? { bookingId: booking._id } : "skip"
  );

  if (booking === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading receipt...</p>
        </div>
      </div>
    );
  }

  if (!booking || !route || !schedule) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Receipt not available</p>
          <Link href={`/dashboard/bookings/${bookingId}`}>
            <Button className="mt-4">Back to Booking</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Only show receipt for completed or paid bookings
  if (booking.status !== "completed" && booking.paymentStatus !== "paid") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Receipt available only for completed trips</p>
          <Link href={`/dashboard/bookings/${bookingId}`}>
            <Button className="mt-4">Back to Booking</Button>
          </Link>
        </div>
      </div>
    );
  }

  const payment = payments && payments.length > 0 ? payments[0] : undefined;

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/bookings/${bookingId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">Receipt / Invoice</h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <ReceiptView booking={booking} route={route} schedule={schedule} payment={payment} />
        </div>
      </div>
    </div>
  );
}

export default function ReceiptPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = use(params);
  return <ReceiptPageContent bookingId={bookingId} />;
}

