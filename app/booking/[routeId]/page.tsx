"use client";

/**
 * SAVE TO EXACTLY THIS PATH:
 * /home/levos_snr/Dev/transport-me/app/booking/[routeId]/page.tsx
 *
 * The folder name must include literal square brackets: [routeId]
 * Run this to create it:
 *   mkdir -p "/home/levos_snr/Dev/transport-me/app/booking/[routeId]"
 */

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Bus, Clock, MapPin, Users,
  CheckCircle2, Loader2, AlertCircle, Ticket, Calendar,
  Zap, Info, User, CreditCard, Tag, X,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────

type Step = 1 | 2 | 3 | 4;

interface PassengerForm {
  name: string;
  idNumber: string;
  seatNumber: string;
}

// ─── Seat layout per vehicle type ─────────────────────────────

function generateSeats(total: number, vehicleType: string) {
  const cols = vehicleType === "matatu" ? 3 : 4;
  const seats: { id: string; row: number; col: number }[] = [];
  let n = 1, row = 1;
  while (n <= total) {
    for (let c = 1; c <= cols && n <= total; c++) {
      seats.push({ id: String(n), row, col: c });
      n++;
    }
    row++;
  }
  return { seats, cols, rows: row - 1 };
}

// ─── Visual Vehicle Diagram ───────────────────────────────────

function VehicleDiagram({
  totalSeats, availableSeats, vehicleType,
  selectedSeats, onToggleSeat, maxSelect, takenCount,
}: {
  totalSeats: number;
  availableSeats: number;
  vehicleType: string;
  selectedSeats: string[];
  onToggleSeat: (id: string) => void;
  maxSelect: number;
  takenCount: number;
}) {
  const { seats, cols, rows } = generateSeats(totalSeats, vehicleType);
  const takenSeats = new Set(
    Array.from({ length: takenCount }, (_, i) => String(totalSeats - i))
  );

  return (
    <div className="select-none">
      <div className="relative mx-auto" style={{ maxWidth: cols === 3 ? 220 : 280 }}>
        {/* Windshield */}
        <div className="h-10 rounded-t-[2.5rem] border-2 border-b-0 border-border bg-muted/30 flex items-center justify-center gap-3 px-5">
          <div className="w-8 h-5 rounded-md bg-primary/15 border border-primary/25" />
          <div className="w-4 h-4 rounded-full bg-amber-400/50 border border-amber-400/70" />
          <div className="w-8 h-5 rounded-md bg-primary/15 border border-primary/25" />
        </div>

        {/* Body */}
        <div className="border-2 border-t-0 border-border bg-card/60 rounded-b-2xl pb-3">
          {/* Driver row */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/60 bg-muted/20 mb-2">
            <div className="w-8 h-8 rounded-full border-2 border-border bg-muted/60 flex items-center justify-center">
              <span className="text-[7px] font-black text-muted-foreground tracking-tight">DRV</span>
            </div>
            <div className="flex items-center gap-1 text-[9px] text-muted-foreground font-mono">
              <div className="w-8 h-5 rounded border border-border/60 bg-muted/40" />
              DOOR
            </div>
          </div>

          {/* Seat rows */}
          <div className="px-3 space-y-1.5">
            {Array.from({ length: rows }, (_, ri) => {
              const rowSeats = seats.filter((s) => s.row === ri + 1);
              return (
                <div key={ri} className="flex gap-1.5 justify-center items-center">
                  {rowSeats.map((seat, ci) => {
                    const taken    = takenSeats.has(seat.id);
                    const selected = selectedSeats.includes(seat.id);
                    const canPick  = !taken && (selected || selectedSeats.length < maxSelect);
                    const addAisle = cols === 4 && ci === 1;
                    return (
                      <React.Fragment key={seat.id}>
                        <button
                          type="button"
                          disabled={taken}
                          onClick={() => canPick && onToggleSeat(seat.id)}
                          title={taken ? "Taken" : `Seat ${seat.id}`}
                          className={cn(
                            "w-9 h-9 rounded-lg border-2 text-[10px] font-bold",
                            "flex items-center justify-center transition-all duration-150",
                            taken    && "border-muted/60 bg-muted/30 text-muted-foreground/30 cursor-not-allowed",
                            selected && "border-primary bg-primary text-primary-foreground scale-110 shadow-lg shadow-primary/40",
                            !taken && !selected && canPick  && "border-border bg-card hover:border-primary/70 hover:bg-primary/10 cursor-pointer text-foreground",
                            !taken && !selected && !canPick && "border-border/50 bg-card/50 text-muted-foreground/50 cursor-not-allowed",
                          )}
                        >
                          {taken ? <X className="size-3" /> : selected ? <CheckCircle2 className="size-3.5" /> : seat.id}
                        </button>
                        {addAisle && <div className="w-2.5 shrink-0" />}
                      </React.Fragment>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Rear bumper */}
          <div className="mx-4 mt-3 h-1.5 rounded-full bg-muted/40 border border-border/40" />
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-5 mt-4 text-xs text-muted-foreground flex-wrap">
        {[
          { cls: "border-border bg-card",                              icon: null,  label: "Available" },
          { cls: "border-primary bg-primary text-primary-foreground", icon: "✓",   label: "Selected"  },
          { cls: "border-muted/60 bg-muted/30",                       icon: "✕",   label: "Taken"     },
        ].map(({ cls, icon, label }) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={cn("w-5 h-5 rounded border-2 flex items-center justify-center text-[8px] font-bold", cls)}>
              {icon}
            </span>
            {label}
          </span>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground mt-1.5">
        {availableSeats} of {totalSeats} seats available
      </p>
    </div>
  );
}

// ─── Step Progress Bar ────────────────────────────────────────

function StepBar({ step }: { step: Step }) {
  const STEPS = [
    { n: 1 as Step, label: "Schedule" },
    { n: 2 as Step, label: "Seats"    },
    { n: 3 as Step, label: "Details"  },
    { n: 4 as Step, label: "Confirm"  },
  ];
  return (
    <div className="flex items-center mb-8">
      {STEPS.map((s, i) => (
        <React.Fragment key={s.n}>
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div className={cn(
              "w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all duration-300",
              step === s.n && "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30",
              step >  s.n  && "border-primary/50 bg-primary/10 text-primary",
              step <  s.n  && "border-border bg-card text-muted-foreground",
            )}>
              {step > s.n ? <CheckCircle2 className="size-3.5" /> : s.n}
            </div>
            <span className={cn(
              "text-[10px] font-medium whitespace-nowrap",
              step >= s.n ? "text-primary" : "text-muted-foreground",
            )}>{s.label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={cn(
              "flex-1 h-0.5 mx-1 mb-4 transition-all duration-500",
              step > s.n ? "bg-primary/50" : "bg-border",
            )} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────

export default function BookingPage() {
  const params  = useParams();
  const router  = useRouter();
  const routeId = params.routeId as string;

  const { data: session, isPending: sessionPending } = useSession();

  const route     = useQuery(api.routes.getRoute, { routeId: routeId as Id<"routes"> });
  const schedules = useQuery(
    api.schedules.getSchedulesByRoute,
    !sessionPending && routeId ? { routeId: routeId as Id<"routes"> } : "skip",
  );
  const createBooking = useMutation(api.bookings.createBooking);

  const [step,           setStep]           = React.useState<Step>(1);
  const [scheduleId,     setScheduleId]     = React.useState("");
  const [passengerCount, setPassengerCount] = React.useState(1);
  const [selectedSeats,  setSelectedSeats]  = React.useState<string[]>([]);
  const [passengers,     setPassengers]     = React.useState<PassengerForm[]>([
    { name: "", idNumber: "", seatNumber: "" },
  ]);
  const [promoCode,  setPromoCode]  = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [result,     setResult]     = React.useState<{ bookingId: string; bookingCode: string } | null>(null);

  const selectedSchedule = React.useMemo(
    () => schedules?.find((s) => s._id === scheduleId) ?? null,
    [schedules, scheduleId],
  );

  // Sync passenger array length
  React.useEffect(() => {
    setPassengers((prev) => {
      if (prev.length === passengerCount) return prev;
      if (passengerCount > prev.length)
        return [...prev, ...Array.from({ length: passengerCount - prev.length }, () =>
          ({ name: "", idNumber: "", seatNumber: "" }))];
      return prev.slice(0, passengerCount);
    });
    setSelectedSeats((prev) => prev.slice(0, passengerCount));
  }, [passengerCount]);

  // Push seat IDs into passenger forms
  React.useEffect(() => {
    setPassengers((prev) => prev.map((p, i) => ({ ...p, seatNumber: selectedSeats[i] ?? "" })));
  }, [selectedSeats]);

  const toggleSeat = (id: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length >= passengerCount) return prev;
      return [...prev, id];
    });
  };

  const updatePassenger = (i: number, f: keyof PassengerForm, v: string) =>
    setPassengers((prev) => prev.map((p, idx) => idx === i ? { ...p, [f]: v } : p));

  const canGo2 = !!scheduleId && !!selectedSchedule && selectedSchedule.availableSeats >= passengerCount;
  const canGo3 = selectedSeats.length === passengerCount;
  const canGo4 = passengers.every((p) => p.name.trim().length >= 2);

  const confirm = async () => {
    if (!selectedSchedule) return;
    setSubmitting(true);
    try {
      const r = await createBooking({
        scheduleId: selectedSchedule._id,
        passengers: passengers.map((p) => ({
          name:       p.name.trim(),
          idNumber:   p.idNumber.trim() || undefined,
          seatNumber: p.seatNumber || undefined,
        })),
        promoCode: promoCode.trim().toUpperCase() || undefined,
      });
      setResult(r);
      toast.success("Booking created! 🎉", { description: `Code: ${r.bookingCode}` });
    } catch (err) {
      toast.error("Booking failed", {
        description: err instanceof Error ? err.message : "Please try again",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading ───────────────────────────────────────────────

  if (sessionPending || route === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Loading booking…</p>
        </div>
      </div>
    );
  }

  if (route === null) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-6 bg-background">
        <AlertCircle className="size-10 text-muted-foreground opacity-50" />
        <p className="font-semibold text-foreground">Route not found</p>
        <Link href="/routes" className="text-sm text-primary hover:underline">← Browse routes</Link>
      </div>
    );
  }

  // ── Success screen ────────────────────────────────────────

  if (result) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="w-20 h-20 rounded-full bg-emerald-400/10 border-2 border-emerald-400/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="size-10 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-foreground mb-2" style={{ fontFamily: "var(--font-syne)" }}>
              You&apos;re Booked!
            </h1>
            <p className="text-sm text-muted-foreground">
              Show this code at boarding. Payment collected onboard or at terminal.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card overflow-hidden text-left">
            <div className="bg-primary/10 border-b border-primary/20 px-6 py-4 flex items-center gap-3">
              <Bus className="size-5 text-primary" />
              <div>
                <p className="font-bold text-foreground text-sm">{route.origin} → {route.destination}</p>
                <p className="text-xs text-muted-foreground">{route.name}</p>
              </div>
            </div>
            <div className="flex items-center px-4 py-0">
              <div className="w-4 h-4 rounded-full bg-background border border-border -ml-6 shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-border/50 mx-2" />
              <div className="w-4 h-4 rounded-full bg-background border border-border -mr-6 shrink-0" />
            </div>
            <div className="px-6 py-4 text-center border-b border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Booking Code</p>
              <p className="font-mono text-3xl font-black text-primary tracking-[0.2em]">{result.bookingCode}</p>
            </div>
            <div className="px-6 py-4 space-y-2.5 text-sm">
              {selectedSchedule && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Departure</span>
                  <span className="font-medium">{selectedSchedule.departureTime}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Passengers</span>
                <span className="font-medium">{passengerCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Seats</span>
                <span className="font-medium font-mono">{selectedSeats.join(", ") || "—"}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border/50">
                <span className="text-muted-foreground">Total</span>
                <span className="font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
                  KES {(route.basePrice * passengerCount).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/user/bookings"
              className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">
              <Ticket className="size-4" /> My Bookings
            </Link>
            <Link href="/routes"
              className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors">
              Book Another
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalPrice = route.basePrice * passengerCount;

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky top bar */}
      <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 h-14">
          <button
            onClick={() => step > 1 ? setStep((s) => (s - 1) as Step) : router.back()}
            className="p-2 rounded-xl hover:bg-muted transition-colors shrink-0"
          >
            <ArrowLeft className="size-4 text-muted-foreground" />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-foreground truncate">
              {route.origin} <span className="text-muted-foreground font-normal">→</span> {route.destination}
            </p>
            <p className="text-xs text-muted-foreground capitalize">{route.vehicleType} · {route.distanceKm}km</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-xs text-muted-foreground">from</p>
            <p className="font-black text-primary text-sm" style={{ fontFamily: "var(--font-syne)" }}>
              KES {route.basePrice.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 lg:px-8 lg:py-8">
        <StepBar step={step} />

        {/* ══════════════════════════════════════
            STEP 1 — Schedule + passenger count
        ══════════════════════════════════════ */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-3 duration-300">
            <div>
              <h2 className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                Choose a Departure
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">Pick time &amp; number of passengers.</p>
            </div>

            {/* Route summary card */}
            <div className="rounded-2xl border border-border bg-card p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Bus className="size-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                  <span>{route.origin}</span>
                  <ArrowRight className="size-3 text-muted-foreground shrink-0" />
                  <span>{route.destination}</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" />{Math.floor(route.durationMinutes / 60)}h {route.durationMinutes % 60}m
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3" />{route.distanceKm}km
                  </span>
                  <span className="capitalize">{route.vehicleType}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-black text-primary text-sm" style={{ fontFamily: "var(--font-syne)" }}>
                  KES {route.basePrice.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">/ seat</p>
              </div>
            </div>

            {/* Amenities */}
            {route.amenities.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {route.amenities.map((a) => (
                  <span key={a} className="text-xs px-2.5 py-1 rounded-full border border-border bg-muted/20 text-muted-foreground">
                    {a === "ac" ? "❄️ AC" : a === "wifi" ? "📶 WiFi" : a === "charging" ? "🔌 Charging" : a}
                  </span>
                ))}
              </div>
            )}

            {/* Stops */}
            {route.stops.length > 0 && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="size-3 shrink-0" />
                Stops: {route.stops.join(" → ")}
              </p>
            )}

            {/* Passenger counter */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="size-4 text-primary" />
                  <span className="font-semibold text-sm text-foreground">Passengers</span>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => setPassengerCount((n) => Math.max(1, n - 1))}
                    className="w-9 h-9 rounded-xl border border-border bg-muted hover:bg-muted/70 flex items-center justify-center font-bold text-lg transition-colors">−</button>
                  <span className="w-6 text-center font-black text-lg" style={{ fontFamily: "var(--font-syne)" }}>
                    {passengerCount}
                  </span>
                  <button onClick={() => setPassengerCount((n) => Math.min(8, n + 1))}
                    className="w-9 h-9 rounded-xl border border-border bg-muted hover:bg-muted/70 flex items-center justify-center font-bold text-lg transition-colors">+</button>
                </div>
              </div>
              {passengerCount > 1 && (
                <p className="text-xs text-muted-foreground mt-2 pl-6">
                  KES {route.basePrice.toLocaleString()} × {passengerCount} = {" "}
                  <span className="font-bold text-foreground">KES {totalPrice.toLocaleString()}</span>
                </p>
              )}
            </div>

            {/* Schedules list */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Available Departures
              </h3>

              {schedules === undefined ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="size-5 text-primary animate-spin" />
                </div>
              ) : schedules.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-border rounded-2xl">
                  <Calendar className="size-7 text-muted-foreground mx-auto mb-2 opacity-40" />
                  <p className="text-sm text-muted-foreground">No departures available yet.</p>
                  <p className="text-xs text-muted-foreground mt-1 opacity-70">
                    Schedules are added by admin. Check back soon.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {schedules.map((sched) => {
                    const enough   = sched.availableSeats >= passengerCount;
                    const selected = scheduleId === sched._id;
                    return (
                      <button key={sched._id} type="button"
                        disabled={!enough}
                        onClick={() => enough && setScheduleId(sched._id)}
                        className={cn(
                          "w-full rounded-2xl border-2 p-4 text-left transition-all duration-150",
                          selected  && "border-primary bg-primary/5 shadow-sm shadow-primary/15",
                          !selected && enough   && "border-border bg-card hover:border-primary/40 hover:bg-primary/5",
                          !enough   && "border-border/50 bg-muted/20 opacity-50 cursor-not-allowed",
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-2.5 h-2.5 rounded-full shrink-0",
                              sched.status === "boarding" ? "bg-amber-400 animate-pulse" : "bg-emerald-400",
                            )} />
                            <div>
                              <p className="font-bold text-foreground text-sm">
                                {sched.departureTime}
                                <span className="mx-1.5 text-muted-foreground font-normal">→</span>
                                {sched.arrivalTime}
                              </p>
                              <p className="text-xs text-muted-foreground capitalize mt-0.5">{sched.status}</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0 flex flex-col items-end gap-1">
                            <p className={cn("text-xs font-semibold",
                              enough ? "text-emerald-400" : "text-destructive")}>
                              {sched.availableSeats} seat{sched.availableSeats !== 1 ? "s" : ""} left
                            </p>
                            {selected && <CheckCircle2 className="size-4 text-primary" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button onClick={() => setStep(2)} disabled={!canGo2}
              className={cn(
                "w-full h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
                canGo2
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 active:scale-[0.98]"
                  : "bg-muted text-muted-foreground cursor-not-allowed",
              )}>
              Choose Seats <ArrowRight className="size-4" />
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════
            STEP 2 — Visual seat picker
        ══════════════════════════════════════ */}
        {step === 2 && selectedSchedule && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-3 duration-300">
            <div>
              <h2 className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                Pick Your Seats
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Select {passengerCount} seat{passengerCount > 1 ? "s" : ""} — tap anywhere you like.
              </p>
            </div>

            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card text-sm">
              <Zap className="size-3.5 text-primary shrink-0" />
              <span className="font-medium">{selectedSchedule.departureTime}</span>
              <span className="text-muted-foreground">→</span>
              <span className="font-medium">{selectedSchedule.arrivalTime}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {selectedSchedule.availableSeats} seats left
              </span>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6">
              <VehicleDiagram
                totalSeats={selectedSchedule.totalSeats}
                availableSeats={selectedSchedule.availableSeats}
                vehicleType={route.vehicleType}
                selectedSeats={selectedSeats}
                onToggleSeat={toggleSeat}
                maxSelect={passengerCount}
                takenCount={selectedSchedule.totalSeats - selectedSchedule.availableSeats}
              />
            </div>

            {/* Selection chip strip */}
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Selected</span>
                <span className={cn("text-xs font-bold tabular-nums",
                  selectedSeats.length === passengerCount ? "text-emerald-400" : "text-amber-400")}>
                  {selectedSeats.length} / {passengerCount}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[28px]">
                {selectedSeats.length > 0 ? selectedSeats.map((s) => (
                  <button key={s} onClick={() => toggleSeat(s)}
                    className="px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-mono font-bold hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive transition-colors group">
                    Seat {s} <X className="size-2.5 inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                )) : (
                  <p className="text-xs text-muted-foreground self-center">Tap seats on the diagram above</p>
                )}
              </div>
            </div>

            <button onClick={() => setStep(3)} disabled={!canGo3}
              className={cn(
                "w-full h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
                canGo3
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 active:scale-[0.98]"
                  : "bg-muted text-muted-foreground cursor-not-allowed",
              )}>
              Enter Passenger Details <ArrowRight className="size-4" />
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════
            STEP 3 — Passenger details
        ══════════════════════════════════════ */}
        {step === 3 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-3 duration-300">
            <div>
              <h2 className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                Passenger Details
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">Names for all travellers.</p>
            </div>

            {passengers.map((p, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-black text-primary">
                    {i + 1}
                  </div>
                  <span className="font-semibold text-sm text-foreground">Passenger {i + 1}</span>
                  {p.seatNumber && (
                    <span className="ml-auto text-xs font-mono font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                      Seat {p.seatNumber}
                    </span>
                  )}
                </div>

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50 pointer-events-none" />
                    <input
                      value={p.name}
                      onChange={(e) => updatePassenger(i, "name", e.target.value)}
                      placeholder="e.g. Jane Muthoni"
                      className={cn(
                        "w-full h-11 pl-9 pr-4 rounded-xl border bg-background text-sm text-foreground",
                        "placeholder:text-muted-foreground/40",
                        "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all",
                        p.name.length > 0 && p.name.trim().length < 2 ? "border-destructive" : "border-input",
                      )}
                    />
                  </div>
                  {p.name.length > 0 && p.name.trim().length < 2 && (
                    <p className="text-xs text-destructive flex items-center gap-1">
                      <X className="size-3" />Name too short
                    </p>
                  )}
                </div>

                {/* ID */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block">
                    ID / Passport <span className="normal-case font-normal text-muted-foreground/60">(optional)</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50 pointer-events-none" />
                    <input
                      value={p.idNumber}
                      onChange={(e) => updatePassenger(i, "idNumber", e.target.value)}
                      placeholder="National ID or Passport No."
                      className="w-full h-11 pl-9 pr-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            ))}

            {/* Promo code */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground block mb-2">
                Promo Code <span className="normal-case font-normal text-muted-foreground/60">(optional)</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
                  <input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="SAVE20"
                    className="w-full h-11 pl-9 pr-4 rounded-xl border border-input bg-background text-sm font-mono text-foreground placeholder:text-muted-foreground/40 placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
                <button type="button"
                  className="px-4 h-11 rounded-xl border border-border bg-muted text-sm font-medium hover:bg-muted/70 transition-colors shrink-0">
                  Apply
                </button>
              </div>
            </div>

            <button onClick={() => setStep(4)} disabled={!canGo4}
              className={cn(
                "w-full h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
                canGo4
                  ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 active:scale-[0.98]"
                  : "bg-muted text-muted-foreground cursor-not-allowed",
              )}>
              Review Booking <ArrowRight className="size-4" />
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════
            STEP 4 — Review & confirm
        ══════════════════════════════════════ */}
        {step === 4 && selectedSchedule && (
          <div className="space-y-5 animate-in fade-in slide-in-from-right-3 duration-300">
            <div>
              <h2 className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                Review &amp; Confirm
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">Everything look right?</p>
            </div>

            {/* Journey summary */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="bg-primary/5 border-b border-border px-5 py-3.5 flex items-center gap-2">
                <Bus className="size-4 text-primary" />
                <span className="font-bold text-sm text-foreground">{route.name}</span>
              </div>
              <div className="px-5 py-4 space-y-3 text-sm">
                {[
                  ["Route",       `${route.origin} → ${route.destination}`],
                  ["Departure",   selectedSchedule.departureTime],
                  ["Arrival",     selectedSchedule.arrivalTime],
                  ["Duration",    `${Math.floor(route.durationMinutes/60)}h ${route.durationMinutes%60}m`],
                  ["Passengers",  String(passengerCount)],
                  ["Seats",       selectedSeats.join(", ") || "—"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium text-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Passenger list */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-3 border-b border-border">
                <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Passengers</span>
              </div>
              <div className="divide-y divide-border/60">
                {passengers.map((p, i) => (
                  <div key={i} className="px-5 py-3.5 flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-black text-primary shrink-0">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground">{p.name}</p>
                      {p.idNumber && <p className="text-xs text-muted-foreground font-mono">{p.idNumber}</p>}
                    </div>
                    {p.seatNumber && (
                      <span className="text-xs font-mono font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full shrink-0">
                        Seat {p.seatNumber}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <div className="rounded-2xl border border-border bg-card p-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>{passengerCount} seat{passengerCount > 1 ? "s" : ""} × KES {route.basePrice.toLocaleString()}</span>
                <span>KES {totalPrice.toLocaleString()}</span>
              </div>
              {promoCode.trim() && (
                <div className="flex justify-between text-emerald-400 text-xs">
                  <span className="flex items-center gap-1"><Tag className="size-3" />{promoCode}</span>
                  <span>applied at checkout</span>
                </div>
              )}
              <div className="flex justify-between font-black text-base pt-2.5 border-t border-border">
                <span>Total</span>
                <span className="text-primary" style={{ fontFamily: "var(--font-syne)" }}>
                  KES {totalPrice.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 rounded-xl border border-border/60 bg-muted/10 text-xs text-muted-foreground">
              <Info className="size-4 shrink-0 mt-0.5 text-primary/50" />
              <span>Payment collected onboard or at the terminal via M-Pesa. Your booking code reserves your seats.</span>
            </div>

            <button onClick={confirm} disabled={submitting}
              className="w-full h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100">
              {submitting
                ? <><Loader2 className="size-4 animate-spin" /> Creating Booking…</>
                : <><Ticket className="size-4" /> Confirm Booking</>}
            </button>

            <p className="text-center text-xs text-muted-foreground">
              By confirming you agree to our{" "}
              <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
