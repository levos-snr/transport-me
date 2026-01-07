"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, use, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { ScheduleSelector } from "@/components/booking/ScheduleSelector";
import { SeatSelector } from "@/components/booking/SeatSelector";
import { BookingForm } from "@/components/booking/BookingForm";
import { MultiPassengerForm } from "@/components/booking/MultiPassengerForm";
import { PromoCodeInput } from "@/components/booking/PromoCodeInput";
import { PaymentForm } from "@/components/booking/PaymentForm";
import { PaymentStatus } from "@/components/booking/PaymentStatus";
import { BookingConfirmation } from "@/components/booking/BookingConfirmation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";
import type { Id } from "@/convex/_generated/dataModel";
import type { BookingFormData } from "@/lib/validations";
import { format } from "date-fns";
import { MAX_SEATS_PER_BOOKING } from "@/lib/constants";
import { usePostHogPageView, trackEvent } from "@/lib/posthog";
import { useSearchParams } from "next/navigation";

type BookingStep = "schedule" | "seats" | "details" | "payment" | "confirmation";

function BookingPageContent({ routeId }: { routeId: string }) {
  const router = useRouter();
  const { user } = useUser();
  const route = useQuery(api.routes.getById, { routeId: routeId as Id<"routes"> });
  const createBooking = useMutation(api.bookings.create);
  const updatePaymentStatus = useMutation(api.bookings.updatePaymentStatus);
  const reserveSeats = useMutation(api.schedules.reserveSeats);

  const [step, setStep] = useState<BookingStep>("schedule");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedScheduleId, setSelectedScheduleId] = useState<Id<"schedules">>();
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [numberOfSeats, setNumberOfSeats] = useState(1);
  const [passengerDetails, setPassengerDetails] = useState<BookingFormData>();
  const [passengers, setPassengers] = useState<any[]>([]);
  const [primaryContact, setPrimaryContact] = useState<{ name: string; email: string; phone: string } | null>(null);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [bookingId, setBookingId] = useState<Id<"bookings">>();
  const [paymentId, setPaymentId] = useState<Id<"payments"> | undefined>();
  const [checkoutRequestID, setCheckoutRequestID] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const hasTrackedBookingStarted = useRef(false);

  // Track page view
  usePostHogPageView();

  const schedule = useQuery(
    api.schedules.getById,
    selectedScheduleId ? { scheduleId: selectedScheduleId } : "skip"
  );

  const booking = useQuery(
    api.bookings.getById,
    bookingId ? { bookingId } : "skip"
  );

  // PostHog: Track booking started (once per component mount when route data is available)
  // IMPORTANT: This must be before any conditional returns to follow Rules of Hooks
  useEffect(() => {
    if (route && !hasTrackedBookingStarted.current) {
      hasTrackedBookingStarted.current = true;
      trackEvent("booking_started", {
        route_id: routeId,
        origin: route.origin,
        destination: route.destination,
        fare: route.fare,
      });
    }
  }, [route, routeId]);

  const handleScheduleSelect = (scheduleId: Id<"schedules">, date: string) => {
    setSelectedScheduleId(scheduleId);
    setSelectedDate(date);
    setStep("seats");

    // PostHog: Track schedule selected
    trackEvent("schedule_selected", {
      route_id: routeId,
      schedule_id: scheduleId,
      travel_date: date,
      origin: route?.origin,
      destination: route?.destination,
    });
  };

  const handleSeatsSelected = (seatNumbers: number[]) => {
    setSelectedSeats(seatNumbers);
    setNumberOfSeats(seatNumbers.length || 1);
    if (route) {
      setFinalAmount(route.fare * (seatNumbers.length || 1));
    }
  };

  const handleSeatsContinue = () => {
    if (selectedSeats.length > 0) {
      // PostHog: Track seats selected
      trackEvent("seats_selected", {
        route_id: routeId,
        seat_count: selectedSeats.length,
        seat_numbers: selectedSeats,
        origin: route?.origin,
        destination: route?.destination,
      });

      setStep("details");
    }
  };

  const handleDetailsSubmit = (data: BookingFormData) => {
    setPassengerDetails(data);

    // PostHog: Track passenger details submitted
    trackEvent("passenger_details_submitted", {
      route_id: routeId,
      passenger_count: 1,
      origin: route?.origin,
      destination: route?.destination,
    });

    setStep("payment");
  };

  const handleMultiPassengerSubmit = (
    passengerList: any[],
    contact: { name: string; email: string; phone: string }
  ) => {
    setPassengers(passengerList);
    setPrimaryContact(contact);

    // PostHog: Track multi-passenger details submitted
    trackEvent("passenger_details_submitted", {
      route_id: routeId,
      passenger_count: passengerList.length,
      origin: route?.origin,
      destination: route?.destination,
    });

    setStep("payment");
  };

  const handlePromoApplied = (discount: number, final: number, code: string) => {
    setPromoDiscount(discount);
    setFinalAmount(final);

    // PostHog: Track promo code applied
    trackEvent("promo_code_applied", {
      route_id: routeId,
      promo_code: code,
      discount_amount: discount,
      final_amount: final,
      origin: route?.origin,
      destination: route?.destination,
    });
  };

  const handlePromoRemoved = () => {
    setPromoDiscount(0);
    setFinalAmount(route?.fare || 0);
  };

  const handlePaymentMethodSelect = async (method: string, paymentDetails?: any) => {
    if (!selectedScheduleId || !route || !user) return;
    if (!passengerDetails && !primaryContact) return;

    setPaymentMethod(method);
    setIsLoading(true);

    const seatCount = selectedSeats.length || numberOfSeats || 1;
    const amount = finalAmount > 0 ? finalAmount : route.fare * seatCount;

    // PostHog: Track payment initiated
    trackEvent("payment_initiated", {
      route_id: routeId,
      payment_method: method,
      amount,
      seat_count: seatCount,
      origin: route.origin,
      destination: route.destination,
      has_promo: promoDiscount > 0,
    });

    try {
      const firstSeatNumber = selectedSeats.length > 0 ? selectedSeats[0] : 1;

      // Reserve seats
      await reserveSeats({
        scheduleId: selectedScheduleId,
        seatCount,
      });

      // Create booking
      const booking = await createBooking({
        userId: user.id,
        routeId: routeId as Id<"routes">,
        scheduleId: selectedScheduleId,
        passengerName: primaryContact?.name || passengerDetails!.passengerName,
        passengerPhone: primaryContact?.phone || passengerDetails!.passengerPhone,
        passengerEmail: primaryContact?.email || passengerDetails!.passengerEmail,
        seatNumber: firstSeatNumber,
        travelDate: selectedDate,
        amount,
        numberOfSeats: seatCount > 1 ? seatCount : undefined,
        passengers: passengers.length > 0 ? passengers : undefined,
        promoCode: promoDiscount > 0 ? "APPLIED" : undefined,
        discountAmount: promoDiscount > 0 ? promoDiscount : undefined,
      });

      setBookingId(booking);

      // Process payment via API
      const paymentResponse = await fetch("/api/payments/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking,
          paymentMethod: method,
          paymentDetails,
        }),
      });

      const paymentData = await paymentResponse.json();

      if (!paymentResponse.ok) {
        throw new Error(paymentData.error || "Payment processing failed");
      }

      // If payment is pending (M-Pesa), show payment status component
      if (paymentData.paymentStatus === "pending" && paymentData.paymentId) {
        // Store payment ID for status checking
        setPaymentId(paymentData.paymentId);
        setCheckoutRequestID(paymentData.checkoutRequestID);
        // Stay on payment step to show status
        return;
      }

      // Payment completed immediately (card payments)
      if (paymentData.paymentStatus === "paid") {
        // PostHog: Track booking completed - key conversion event
        trackEvent("booking_completed", {
          route_id: routeId,
          booking_id: booking,
          payment_method: method,
          amount,
          seat_count: seatCount,
          origin: route.origin,
          destination: route.destination,
          travel_date: selectedDate,
          has_promo: promoDiscount > 0,
          discount_amount: promoDiscount,
        });

        setStep("confirmation");
      }
    } catch (error) {
      console.error("Booking error:", error);
      // PostHog: Track booking error
      trackEvent("booking_error", {
        route_id: routeId,
        error_message: error instanceof Error ? error.message : "Unknown error",
        payment_method: method,
        amount,
      });
      alert(error instanceof Error ? error.message : "Booking failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (route === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading route...</p>
        </div>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Route not found</p>
          <Link href="/routes">
            <Button className="mt-4">Back to Route</Button>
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
            <Link href="/routes">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">Book Your Journey</h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Route Summary */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>
                {route.origin} → {route.destination}
              </CardTitle>
              <CardDescription>
                {route.distance} km • {route.duration} minutes • KES {route.fare.toLocaleString()}
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Booking Steps */}
          {step === "schedule" && (
            <ScheduleSelector
              routeId={routeId as Id<"routes">}
              onSelectSchedule={handleScheduleSelect}
              selectedScheduleId={selectedScheduleId}
            />
          )}

          {step === "seats" && selectedScheduleId && schedule && (
            <>
              <SeatSelector
                scheduleId={selectedScheduleId}
                vehicleType={route?.vehicleType}
                totalSeats={schedule.totalSeats}
                onSeatsSelected={handleSeatsSelected}
                maxSeats={MAX_SEATS_PER_BOOKING}
                selectedSeats={selectedSeats}
              />
              <div className="mt-4 flex justify-end">
                <Button
                  onClick={handleSeatsContinue}
                  disabled={selectedSeats.length === 0}
                >
                  Continue to Passenger Details
                </Button>
              </div>
            </>
          )}

          {step === "details" && (
            <>
              {selectedSeats.length === 0 && (
                <Card className="mb-4">
                  <CardHeader>
                    <CardTitle>Number of Seats</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Input
                      type="number"
                      min="1"
                      max={MAX_SEATS_PER_BOOKING}
                      value={numberOfSeats}
                      onChange={(e) => {
                        const seats = parseInt(e.target.value) || 1;
                        setNumberOfSeats(Math.min(seats, MAX_SEATS_PER_BOOKING));
                        setFinalAmount(route.fare * Math.min(seats, MAX_SEATS_PER_BOOKING));
                      }}
                      className="w-32"
                    />
                  </CardContent>
                </Card>
              )}
              {selectedSeats.length > 0 && (
                <Card className="mb-4">
                  <CardHeader>
                    <CardTitle>Selected Seats</CardTitle>
                    <CardDescription>
                      You have selected {selectedSeats.length} seat{selectedSeats.length > 1 ? "s" : ""}: {selectedSeats.join(", ")}
                    </CardDescription>
                  </CardHeader>
                </Card>
              )}
              {(selectedSeats.length === 0 && numberOfSeats === 1) || selectedSeats.length === 1 ? (
                <BookingForm
                  onSubmit={handleDetailsSubmit}
                  defaultValues={{
                    travelDate: selectedDate,
                    seatNumber: selectedSeats[0] || 1,
                  }}
                />
              ) : (
                <MultiPassengerForm
                  numberOfSeats={selectedSeats.length || numberOfSeats}
                  onSubmit={handleMultiPassengerSubmit}
                  isLoading={isLoading}
                />
              )}
            </>
          )}

          {step === "payment" && schedule && route && (
            <>
              {paymentId && checkoutRequestID ? (
                <PaymentStatus
                  paymentId={paymentId}
                  bookingId={bookingId!}
                  checkoutRequestID={checkoutRequestID}
                  onPaymentComplete={() => {
                    trackEvent("booking_completed", {
                      route_id: routeId,
                      booking_id: bookingId,
                      payment_method: paymentMethod,
                      amount: finalAmount > 0 ? finalAmount : route.fare * numberOfSeats,
                    });
                    setStep("confirmation");
                  }}
                  onPaymentFailed={() => {
                    setPaymentId(undefined);
                    setCheckoutRequestID(null);
                    alert("Payment failed. Please try again with a different payment method.");
                  }}
                />
              ) : (
                <>
                  <PromoCodeInput
                    routeId={routeId as Id<"routes">}
                    amount={route.fare * numberOfSeats}
                    onPromoApplied={handlePromoApplied}
                    onPromoRemoved={handlePromoRemoved}
                  />
                  <PaymentForm
                    amount={finalAmount > 0 ? finalAmount : route.fare * numberOfSeats}
                    onPaymentMethodSelect={handlePaymentMethodSelect}
                    isLoading={isLoading}
                    defaultPhone={primaryContact?.phone || passengerDetails?.passengerPhone}
                  />
                </>
              )}
            </>
          )}

          {step === "confirmation" && booking && route && schedule && (
            <BookingConfirmation booking={booking} route={route} schedule={schedule} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingPage({
  params,
}: {
  params: Promise<{ routeId: string }>;
}) {
  // Unwrap the params Promise using React.use()
  const { routeId } = use(params);

  return (
    <ConvexProvider client={convex}>
      <BookingPageContent routeId={routeId} />
    </ConvexProvider>
  );
}
