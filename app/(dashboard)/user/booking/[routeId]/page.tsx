"use client";

/**
 * app/(dashboard)/user/booking/[routeId]/page.tsx
 *
 * Booking + payment page — enforces payment before booking is confirmed.
 *
 * Flow:
 *   1. User selects a schedule + adds passengers
 *   2. Clicks "Book & Pay" → creates booking (status: pending)
 *   3. PaymentModal opens immediately (forceOpen — can't be closed without paying)
 *   4. On payment success → navigate to booking detail
 *   5. On cancel → cancel the booking + return to route
 */

import React, { Suspense } from "react";
import {
  ArrowLeft, Bus, Clock, Wifi, Wind, Power, Plus, Trash2,
  Loader2, AlertCircle, Users, MapPin, Tag,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useProfile } from "@/hooks/use-profile";
import { PaymentModal } from "@/components/payment/PaymentModal";

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  wifi:     <Wifi  className="size-3" />,
  ac:       <Wind  className="size-3" />,
  charging: <Power className="size-3" />,
};
const AMENITY_LABELS: Record<string, string> = {
  wifi: "WiFi", ac: "AC", charging: "Charging",
};

interface Passenger {
  name:     string;
  idNumber: string;
}

interface PendingBooking {
  bookingId:   Id<"bookings">;
  bookingCode: string;
  totalAmount: number;
}

// ── Inner component (uses hooks that need Suspense) ────────────────────────────

function BookingContent() {
  const router  = useRouter();
  const params  = useParams();
  const routeId = params.routeId as string;

  const { profile }      = useProfile();
  const route            = useQuery(api.routes.getRoute, { routeId: routeId as Id<"routes"> });
  const schedules        = useQuery(api.schedules.getSchedulesByRoute, {
    routeId: routeId as Id<"routes">,
  });

  const createBooking = useMutation(api.bookings.createBooking);
  const cancelBooking = useMutation(api.bookings.cancelBooking);

  // Form state
  const [selectedScheduleId, setSelectedScheduleId] = React.useState<string | null>(null);
  const [passengers,         setPassengers]         = React.useState<Passenger[]>([
    { name: profile?.user?.name ?? "", idNumber: "" },
  ]);
  const [promoCode,   setPromoCode]   = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // Payment state
  const [pendingBooking, setPendingBooking] = React.useState<PendingBooking | null>(null);

  // Pre-fill first passenger name from profile
  React.useEffect(() => {
    if (profile?.user?.name && passengers[0].name === "") {
      setPassengers((prev) => [{ ...prev[0], name: profile.user!.name }, ...prev.slice(1)]);
    }
  }, [profile?.user?.name]);

  // ── Derived values ──────────────────────────────────────────────────────────

  const selectedSchedule = schedules?.find((s) => s._id === selectedScheduleId);
  const totalAmount      = route ? route.basePrice * passengers.filter((p) => p.name.trim()).length : 0;
  const validPassengers  = passengers.filter((p) => p.name.trim().length > 0);

  // ── Passenger helpers ───────────────────────────────────────────────────────

  const addPassenger = () =>
    setPassengers((prev) => [...prev, { name: "", idNumber: "" }]);

  const removePassenger = (i: number) =>
    setPassengers((prev) => prev.filter((_, idx) => idx !== i));

  const updatePassenger = (i: number, field: keyof Passenger, value: string) =>
    setPassengers((prev) =>
      prev.map((p, idx) => (idx === i ? { ...p, [field]: value } : p)),
    );

  // ── Submit: create booking then open payment modal ──────────────────────────

  const handleBookAndPay = async () => {
    if (!selectedScheduleId) {
      toast.error("Please select a departure schedule");
      return;
    }
    if (validPassengers.length === 0) {
      toast.error("Add at least one passenger name");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createBooking({
        scheduleId: selectedScheduleId as Id<"schedules">,
        passengers: validPassengers.map((p) => ({
          name:     p.name.trim(),
          idNumber: p.idNumber.trim() || undefined,
        })),
        promoCode: promoCode.trim() || undefined,
      });

      setPendingBooking({
        bookingId:   result.bookingId,
        bookingCode: result.bookingCode,
        totalAmount,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create booking");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Payment success ─────────────────────────────────────────────────────────

  const handlePaymentSuccess = () => {
    if (pendingBooking) {
      router.push(`/user/bookings/${pendingBooking.bookingId}`);
    }
  };

  // ── Payment cancel (cancel booking + return) ────────────────────────────────

  const handlePaymentClose = async () => {
    if (!pendingBooking) return;
    try {
      await cancelBooking({ bookingId: pendingBooking.bookingId });
      toast.info("Booking cancelled");
    } catch {
      // ignore — booking will expire
    }
    setPendingBooking(null);
  };

  // ── Loading states ──────────────────────────────────────────────────────────

  if (route === undefined || schedules === undefined) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  if (route === null) {
    return (
      <div className="p-8 text-center">
        <p className="font-semibold text-foreground mb-2">Route not found</p>
        <Link href="/user/routes" className="text-sm text-primary hover:underline">
          Browse routes →
        </Link>
      </div>
    );
  }

  const availableSchedules = schedules.filter((s) =>
    ["scheduled", "boarding"].includes(s.status) && s.availableSeats > 0,
  );

  // ── Payment modal overlay (forceOpen — can't escape without paying/cancelling) ──

  if (pendingBooking) {
    return (
      <PaymentModal
        bookingId={pendingBooking.bookingId}
        bookingCode={pendingBooking.bookingCode}
        amount={pendingBooking.totalAmount}
        defaultPhone={profile?.phone ?? ""}
        onClose={handlePaymentClose}
        onSuccess={handlePaymentSuccess}
        forceOpen
      />
    );
  }

  // ── Main form ───────────────────────────────────────────────────────────────

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-6 animate-in fade-in duration-400">
      {/* Back */}
      <Link
        href="/user/routes"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="size-4" />
        Back to routes
      </Link>

      {/* Route summary */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-lg capitalize font-medium">
                {route.vehicleType}
              </span>
              <span className="text-xs text-muted-foreground">{route.name}</span>
            </div>
            <div className="flex items-center gap-3 font-bold text-foreground text-lg">
              <span>{route.origin}</span>
              <span className="text-primary">→</span>
              <span>{route.destination}</span>
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-muted-foreground">per seat</p>
            <p className="text-xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
              KES {route.basePrice.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="size-3" />
            {Math.floor(route.durationMinutes / 60)}h
            {route.durationMinutes % 60 > 0 && ` ${route.durationMinutes % 60}m`}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="size-3" />
            {route.distanceKm} km
          </span>
          {route.amenities.map((a) => (
            <span key={a} className="flex items-center gap-1 bg-muted px-1.5 py-0.5 rounded-lg">
              {AMENITY_ICONS[a]}
              {AMENITY_LABELS[a] ?? a}
            </span>
          ))}
        </div>
      </div>

      {/* Schedule selection */}
      <div className="space-y-3">
        <h2 className="font-bold text-foreground flex items-center gap-2">
          <Bus className="size-4 text-primary" />
          Select Departure
        </h2>

        {availableSchedules.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center">
            <Bus className="size-8 text-muted-foreground mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-foreground mb-1">No schedules available</p>
            <p className="text-sm text-muted-foreground">
              Check back later or contact us for assistance.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {availableSchedules.map((s) => (
              <button
                key={s._id}
                onClick={() => setSelectedScheduleId(s._id)}
                className={cn(
                  "w-full text-left p-4 rounded-2xl border transition-all",
                  selectedScheduleId === s._id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/30",
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-foreground">
                      {s.departureTime}
                      <span className="text-muted-foreground font-normal mx-2">→</span>
                      {s.arrivalTime}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {s.availableSeats} seat{s.availableSeats !== 1 ? "s" : ""} available
                    </p>
                  </div>
                  <div
                    className={cn(
                      "w-5 h-5 rounded-full border-2 transition-all",
                      selectedScheduleId === s._id
                        ? "border-primary bg-primary"
                        : "border-muted-foreground",
                    )}
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Passengers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-foreground flex items-center gap-2">
            <Users className="size-4 text-primary" />
            Passengers
          </h2>
          {selectedSchedule && passengers.length < selectedSchedule.availableSeats && (
            <button
              onClick={addPassenger}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium transition-colors"
            >
              <Plus className="size-3.5" />
              Add passenger
            </button>
          )}
        </div>

        <div className="space-y-3">
          {passengers.map((p, i) => (
            <div key={i} className="flex gap-2 items-start">
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => updatePassenger(i, "name", e.target.value)}
                  placeholder={`Passenger ${i + 1} full name *`}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
                <input
                  type="text"
                  value={p.idNumber}
                  onChange={(e) => updatePassenger(i, "idNumber", e.target.value)}
                  placeholder="ID / Passport number (optional)"
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
              </div>
              {passengers.length > 1 && (
                <button
                  onClick={() => removePassenger(i)}
                  className="mt-2 p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Promo code */}
      <div className="space-y-2">
        <h2 className="font-bold text-foreground flex items-center gap-2">
          <Tag className="size-4 text-primary" />
          Promo Code
          <span className="text-xs text-muted-foreground font-normal">(optional)</span>
        </h2>
        <input
          type="text"
          value={promoCode}
          onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
          placeholder="Enter promo code"
          className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
        />
      </div>

      {/* Order summary */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h2 className="font-bold text-foreground">Order Summary</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>
              {route.origin} → {route.destination}
            </span>
            <span>KES {route.basePrice.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Passengers</span>
            <span>× {validPassengers.length}</span>
          </div>
          <div className="border-t border-border pt-2 flex justify-between font-black text-foreground">
            <span>Total</span>
            <span
              className="text-primary"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              KES {totalAmount.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Payment notice */}
        <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-400/5 border border-amber-400/20 text-xs text-amber-400">
          <AlertCircle className="size-3.5 mt-0.5 shrink-0" />
          <span>
            Payment via M-Pesa is required to confirm your booking. You'll be
            prompted to enter your PIN on your phone.
          </span>
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleBookAndPay}
        disabled={
          isSubmitting ||
          !selectedScheduleId ||
          validPassengers.length === 0 ||
          availableSchedules.length === 0
        }
        className={cn(
          "w-full h-12 rounded-xl font-bold text-sm transition-all",
          "bg-primary text-primary-foreground hover:bg-primary/90",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          "shadow-sm shadow-primary/20 flex items-center justify-center gap-2",
        )}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Creating booking…
          </>
        ) : (
          `Book & Pay KES ${totalAmount.toLocaleString()}`
        )}
      </button>
    </div>
  );
}

// ── Page export ───────────────────────────────────────────────────────────────

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
