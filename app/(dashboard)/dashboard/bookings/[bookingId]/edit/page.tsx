"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { use } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { EditBookingForm } from "@/components/booking/EditBookingForm";
import type { Id } from "@/convex/_generated/dataModel";
import { format } from "date-fns";

function EditBookingContent({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { user } = useUser();
  const booking = useQuery(api.bookings.getById, { bookingId: bookingId as Id<"bookings"> });
  const route = useQuery(
    api.routes.getById,
    booking?.routeId ? { routeId: booking.routeId } : "skip"
  );
  const schedule = useQuery(
    api.schedules.getById,
    booking?.scheduleId ? { scheduleId: booking.scheduleId } : "skip"
  );
  const availableSchedules = useQuery(
    api.schedules.getByRoute,
    booking?.routeId ? { routeId: booking.routeId } : "skip"
  );
  const occupiedSeats = useQuery(
    api.schedules.getOccupiedSeats,
    booking?.scheduleId ? { scheduleId: booking.scheduleId } : "skip"
  );
  const updateBooking = useMutation(api.bookings.update);

  const handleSubmit = async (data: {
    travelDate: string;
    scheduleId: string;
    seatNumber: number;
    numberOfSeats: number;
    passengerName: string;
    passengerPhone: string;
    passengerEmail: string;
  }) => {
    try {
      await updateBooking({
        bookingId: bookingId as Id<"bookings">,
        scheduleId: data.scheduleId as Id<"schedules">,
        travelDate: data.travelDate,
        seatNumber: data.seatNumber,
        numberOfSeats: data.numberOfSeats,
        passengerName: data.passengerName,
        passengerPhone: data.passengerPhone,
        passengerEmail: data.passengerEmail,
      });
      alert("Booking updated successfully!");
      router.push(`/dashboard/bookings/${bookingId}`);
    } catch (error: any) {
      console.error("Update error:", error);
      alert(error.message || "Failed to update booking");
    }
  };

  const handleCancel = () => {
    router.push(`/dashboard/bookings/${bookingId}`);
  };

  if (booking === undefined || route === undefined || schedule === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (!booking || booking.userId !== user?.id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Booking not found or access denied</p>
          <Link href="/dashboard/bookings">
            <Button>Back to Bookings</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Check if booking can be edited
  if (booking.status === "cancelled" || booking.status === "completed") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-muted-foreground mb-4">
            This booking cannot be edited because it is {booking.status}.
          </p>
          <Link href={`/dashboard/bookings/${bookingId}`}>
            <Button>Back to Booking Details</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Filter schedules for the selected date and future dates
  const today = format(new Date(), "yyyy-MM-dd");
  const filteredSchedules = (availableSchedules || []).filter((sched) => {
    const scheduleDate = new Date(sched.date);
    const todayDate = new Date(today);
    return scheduleDate >= todayDate;
  });

  // If no schedules available, show message
  if (filteredSchedules.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-muted-foreground mb-4">
            No available schedules found for this route. Please contact support for assistance.
          </p>
          <Link href={`/dashboard/bookings/${bookingId}`}>
            <Button>Back to Booking Details</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href={`/dashboard/bookings/${bookingId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Edit Booking</h1>
              <p className="text-muted-foreground mt-1">
                Booking Code: <span className="font-mono font-semibold">{booking.bookingCode}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <EditBookingForm
            booking={booking}
            route={route}
            schedule={schedule}
            availableSchedules={filteredSchedules}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            occupiedSeats={occupiedSeats || []}
          />
        </div>
      </div>
    </div>
  );
}

export default function EditBookingPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = use(params);
  return <EditBookingContent bookingId={bookingId} />;
}

