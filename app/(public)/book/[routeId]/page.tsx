"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, use } from "react";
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

type BookingStep = "date" | "schedule" | "seats" | "details" | "payment" | "confirmation";

function BookingPageContent({ routeId }: { routeId: string }) {
  const router = useRouter();
  const { user } = useUser();
  const route = useQuery(api.routes.getById, { routeId: routeId as Id<"routes"> });
  const createBooking = useMutation(api.bookings.create);
  const updatePaymentStatus = useMutation(api.bookings.updatePaymentStatus);
  const reserveSeats = useMutation(api.schedules.reserveSeats);

  const [step, setStep] = useState<BookingStep>("date");
  const [selectedDate, setSelectedDate] = useState(
    format(new Date(), "yyyy-MM-dd")
  );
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
  const [isLoading, setIsLoading] = useState(false);

  const schedule = useQuery(
    api.schedules.getById,
    selectedScheduleId ? { scheduleId: selectedScheduleId } : "skip"
  );

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setStep("schedule");
  };

  const handleScheduleSelect = (scheduleId: Id<"schedules">) => {
    setSelectedScheduleId(scheduleId);
    setStep("seats");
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
      setStep("details");
    }
  };

  const handleDetailsSubmit = (data: BookingFormData) => {
    setPassengerDetails(data);
    setStep("payment");
  };

  const handleMultiPassengerSubmit = (
    passengerList: any[],
    contact: { name: string; email: string; phone: string }
  ) => {
    setPassengers(passengerList);
    setPrimaryContact(contact);
    setStep("payment");
  };

  const handlePromoApplied = (discount: number, final: number, code: string) => {
    setPromoDiscount(discount);
    setFinalAmount(final);
  };

  const handlePromoRemoved = () => {
    setPromoDiscount(0);
    setFinalAmount(route?.fare || 0);
  };

  const handlePaymentMethodSelect = async (method: string) => {
    if (!selectedScheduleId || !route || !user) return;
    if (!passengerDetails && !primaryContact) return;

    setPaymentMethod(method);
    setIsLoading(true);

    try {
      const seatCount = selectedSeats.length || numberOfSeats || 1;
      const amount = finalAmount > 0 ? finalAmount : route.fare * seatCount;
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

      // Simulate payment processing (in real app, this would call payment gateway)
      // For now, we'll mark as paid immediately
      await updatePaymentStatus({
        bookingId: booking,
        paymentStatus: "paid",
        paymentMethod: method,
      });

      setStep("confirmation");
    } catch (error) {
      console.error("Booking error:", error);
      alert("Booking failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const booking = useQuery(
    api.bookings.getById,
    bookingId ? { bookingId } : "skip"
  );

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
          {step === "date" && (
            <Card>
              <CardHeader>
                <CardTitle>Select Travel Date</CardTitle>
                <CardDescription>Choose your preferred travel date</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <Calendar className="h-4 w-4 inline mr-2" />
                      Travel Date
                    </label>
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={format(new Date(), "yyyy-MM-dd")}
                    />
                  </div>
                  <Button
                    onClick={() => setStep("schedule")}
                    className="w-full"
                    disabled={!selectedDate}
                  >
                    Continue
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === "schedule" && (
            <ScheduleSelector
              routeId={routeId as Id<"routes">}
              selectedDate={selectedDate}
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
              />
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
