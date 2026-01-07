"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useRouter, use } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ModifyBookingForm } from "@/components/booking/ModifyBookingForm";
import type { Id } from "@/convex/_generated/dataModel";
import { trackEvent } from "@/lib/posthog";

function ModifyBookingContent({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { user } = useUser();
  const booking = useQuery(api.bookings.getById, { bookingId: bookingId as Id<"bookings"> });
  const modifyBooking = useMutation(api.bookings.modify);
  const [isLoading, setIsLoading] = useState(false);

  const handleModify = async (changes: any) => {
    if (!booking || !user) return;

    setIsLoading(true);
    try {
      const result = await modifyBooking({
        bookingId: bookingId as Id<"bookings">,
        ...changes,
      });

      trackEvent("booking_modified", {
        booking_id: bookingId,
        booking_code: booking.bookingCode,
        modification_fee: result.modificationFee,
        changes: Object.keys(result.changes),
      });

      alert(
        result.modificationFee > 0
          ? `Booking modified successfully. Modification fee: KES ${result.modificationFee.toLocaleString()}`
          : "Booking modified successfully"
      );
      router.push(`/dashboard/bookings/${bookingId}`);
    } catch (error) {
      trackEvent("modification_error", {
        booking_id: bookingId,
        error_message: error instanceof Error ? error.message : "Unknown error",
      });
      alert(error instanceof Error ? error.message : "Failed to modify booking");
    } finally {
      setIsLoading(false);
    }
  };

  if (booking === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading booking...</p>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Booking not found</p>
          <Link href="/dashboard/bookings">
            <Button className="mt-4">Back to Bookings</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Check if booking can be modified
  if (booking.status === "cancelled" || booking.status === "completed") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">This booking cannot be modified</p>
          <Link href={`/dashboard/bookings/${bookingId}`}>
            <Button className="mt-4">Back to Booking</Button>
          </Link>
        </div>
      </div>
    );
  }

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
            <h1 className="text-xl font-bold text-foreground">Modify Booking</h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-2xl mx-auto">
          <ModifyBookingForm
            booking={booking}
            onModify={handleModify}
            onCancel={() => router.push(`/dashboard/bookings/${bookingId}`)}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}

export default function ModifyBookingPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = use(params);
  return <ModifyBookingContent bookingId={bookingId} />;
}
