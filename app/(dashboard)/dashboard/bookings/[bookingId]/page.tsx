"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  Edit, 
  X, 
  Download, 
  Printer,
  Calendar,
  MapPin,
  CreditCard,
  User,
  Phone,
  Mail,
  Clock,
  Bus,
  CheckCircle2,
  XCircle,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { QRCode } from "@/components/booking/QRCode";
import { CancellationModal } from "@/components/booking/CancellationModal";
import { downloadBookingTicket, printBookingTicket } from "@/lib/pdf";
import type { Id } from "@/convex/_generated/dataModel";
import { trackEvent } from "@/lib/posthog";


function BookingDetailContent({ bookingId }: { bookingId: string }) {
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
  const cancelBooking = useMutation(api.bookings.cancel);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancel = async (reason?: string) => {
    if (!booking) return;
    
    setIsCancelling(true);
    try {
      const result = await cancelBooking({ 
        bookingId: bookingId as Id<"bookings">,
        reason,
      });

      // PostHog: Track booking cancellation - churn indicator
      trackEvent("booking_cancelled", {
        booking_id: bookingId,
        booking_code: booking.bookingCode,
        origin: route?.origin,
        destination: route?.destination,
        amount: booking.amount,
        travel_date: booking.travelDate,
        refund_amount: result.refundAmount,
        can_refund: result.canRefund,
      });

      setShowCancelModal(false);
      alert(
        result.canRefund
          ? `Booking cancelled. Refund of KES ${result.refundAmount.toLocaleString()} will be processed within 3-5 business days.`
          : "Booking cancelled successfully."
      );
      router.push("/dashboard/bookings");
    } catch (error) {
      // PostHog: Track cancellation error
      trackEvent("cancellation_error", {
        booking_id: bookingId,
        error_message: error instanceof Error ? error.message : "Unknown error",
      });
      alert(error instanceof Error ? error.message : "Failed to cancel booking");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleDownloadTicket = () => {
    if (booking && route && schedule) {
      // PostHog: Track ticket download - Fixed to use trackEvent instead of posthog.capture
      trackEvent("ticket_downloaded", {
        booking_id: bookingId,
        booking_code: booking.bookingCode,
        origin: route.origin,
        destination: route.destination,
      });
      downloadBookingTicket(booking, route, schedule);
    }
  };

  const handlePrintTicket = () => {
    if (booking && route && schedule) {
      // PostHog: Track ticket print
      trackEvent("ticket_printed", {
        booking_id: bookingId,
        booking_code: booking.bookingCode,
        origin: route.origin,
        destination: route.destination,
      });
      printBookingTicket(booking, route, schedule);
    }
  };

  const canEdit = booking && 
    (booking.status === "pending" || booking.status === "confirmed") &&
    booking.userId === user?.id;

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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case "pending":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case "cancelled":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-blue-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard/bookings">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">Booking Details</h1>
                <p className="text-muted-foreground mt-1">
                  Booking Code: <span className="font-mono font-semibold">{booking.bookingCode}</span>
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {canEdit && (
                <Link href={`/dashboard/bookings/${bookingId}/edit`}>
                  <Button variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Booking
                  </Button>
                </Link>
              )}
              {route && schedule && (
                <>
                  <Button
                    variant="outline"
                    onClick={handleDownloadTicket}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handlePrintTicket}
                  >
                    <Printer className="h-4 w-4 mr-2" />
                    Print
                  </Button>
                </>
              )}
              {canEdit && (
                <>
                  <Link href={`/dashboard/bookings/${bookingId}/edit`}>
                    <Button variant="outline">
                      <Edit className="h-4 w-4 mr-2" />
                      Modify Booking
                    </Button>
                  </Link>
                  <Button variant="destructive" onClick={() => setShowCancelModal(true)}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel Booking
                  </Button>
                </>
              )}
              {booking.status === "completed" && (
                <Link href={`/book/${booking.routeId}?rebook=${bookingId}`}>
                  <Button>
                    <Calendar className="h-4 w-4 mr-2" />
                    Rebook This Journey
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            {/* Booking Status */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Booking Status</CardTitle>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusColor(booking.status)}`}>
                    {getStatusIcon(booking.status)}
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Payment Status:</span>
                    <span className={`font-medium ${
                      booking.paymentStatus === "paid" ? "text-green-600" : 
                      booking.paymentStatus === "pending" ? "text-yellow-600" : 
                      "text-red-600"
                    }`}>
                      {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
                    </span>
                  </div>
                  {booking.paymentMethod && (
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Payment Method:</span>
                      <span className="font-medium">{booking.paymentMethod}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Route Information */}
            <Card>
              <CardHeader>
                <CardTitle>Route Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold text-lg">
                        {route.origin} → {route.destination}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {route.distance} km • {route.duration} minutes
                      </p>
                    </div>
                  </div>
                  {route.stops && route.stops.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Stops:</p>
                      <div className="flex flex-wrap gap-2">
                        {route.stops.map((stop, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-muted rounded text-sm"
                          >
                            {stop}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {route.amenities && route.amenities.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Amenities:</p>
                      <div className="flex flex-wrap gap-2">
                        {route.amenities.map((amenity, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-primary/10 text-primary rounded text-sm"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Schedule Information */}
            <Card>
              <CardHeader>
                <CardTitle>Schedule Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Travel Date</p>
                      <p className="font-semibold">
                        {format(new Date(booking.travelDate), "MMM dd, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Departure Time</p>
                      <p className="font-semibold">{schedule.departureTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Arrival Time</p>
                      <p className="font-semibold">{schedule.arrivalTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bus className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Seat Number</p>
                      <p className="font-semibold">
                        {booking.seatNumber}
                        {booking.numberOfSeats && booking.numberOfSeats > 1 && 
                          ` - ${booking.seatNumber + booking.numberOfSeats - 1}`
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Passenger Information */}
            <Card>
              <CardHeader>
                <CardTitle>Passenger Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Name</p>
                      <p className="font-semibold">{booking.passengerName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Phone</p>
                      <p className="font-semibold">{booking.passengerPhone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p className="font-semibold">{booking.passengerEmail}</p>
                    </div>
                  </div>
                  {booking.passengers && booking.passengers.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Additional Passengers:</p>
                      <div className="space-y-2">
                        {booking.passengers.map((passenger, idx) => (
                          <div key={idx} className="p-2 bg-muted rounded">
                            <p className="font-medium">{passenger.name}</p>
                            <p className="text-sm text-muted-foreground">{passenger.phone}</p>
                            {passenger.idNumber && (
                              <p className="text-sm text-muted-foreground">ID: {passenger.idNumber}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Payment Information */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-semibold">KES {booking.amount.toLocaleString()}</span>
                  </div>
                  {booking.discountAmount && booking.discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount:</span>
                      <span>-KES {booking.discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  {booking.promoCode && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Promo Code:</span>
                      <span className="font-mono">{booking.promoCode}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total Paid:</span>
                      <span className="text-xl font-bold text-primary">
                        KES {booking.amount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* QR Code */}
            <QRCode bookingCode={booking.bookingCode} size={200} />

            {/* Booking Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Booking Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium">Created</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(booking.createdAt), "MMM dd, yyyy 'at' HH:mm")}
                    </p>
                  </div>
                  {booking.updatedAt !== booking.createdAt && (
                    <div>
                      <p className="text-sm font-medium">Last Updated</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(booking.updatedAt), "MMM dd, yyyy 'at' HH:mm")}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {showCancelModal && booking && (
        <CancellationModal
          booking={booking}
          schedule={schedule || null}
          onCancel={handleCancel}
          onClose={() => setShowCancelModal(false)}
          isLoading={isCancelling}
        />
      )}
    </div>
  );
}

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = use(params);
  return <BookingDetailContent bookingId={bookingId} />;
}
