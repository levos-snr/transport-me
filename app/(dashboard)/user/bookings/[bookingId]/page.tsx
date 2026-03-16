"use client";

/**
 * app/(dashboard)/user/bookings/[bookingId]/page.tsx
 * → URL: /user/bookings/:bookingId
 *
 * FIXES:
 *  - This file's existence fixes the 404 — Next.js needs the folder
 *    app/(dashboard)/user/bookings/[bookingId]/page.tsx
 *
 * Features:
 *  - Full ticket display (route, schedule, passengers, payment)
 *  - Pay Now button (M-Pesa STK Push) for unpaid bookings
 *  - Cancel booking with confirmation
 *  - QR boarding-pass visual
 *  - Download PDF placeholder
 */

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  ArrowLeft, CheckCircle2, XCircle, Clock, Bus, Users,
  CreditCard, QrCode, Download, Loader2, AlertCircle, MapPin,
  User, Hash, RefreshCw, Receipt,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useProfile } from "@/hooks/use-profile";
import { PayNowButton } from "@/components/payment/PayNowButton";

// ── Config maps ───────────────────────────────────────────────

const BOOKING_STATUS = {
  confirmed: { label: "Confirmed", icon: CheckCircle2, cls: "bg-emerald-400/10 text-emerald-400 border-emerald-400/25" },
  completed: { label: "Completed", icon: CheckCircle2, cls: "bg-blue-400/10 text-blue-400 border-blue-400/25"         },
  cancelled: { label: "Cancelled", icon: XCircle,      cls: "bg-destructive/10 text-destructive border-destructive/25" },
  pending:   { label: "Pending",   icon: Clock,        cls: "bg-amber-400/10 text-amber-400 border-amber-400/25"      },
  refunded:  { label: "Refunded",  icon: RefreshCw,    cls: "bg-muted text-muted-foreground border-border"            },
} as const;

const PAYMENT_STATUS = {
  pending:  { label: "Awaiting payment", cls: "text-amber-400"  },
  paid:     { label: "Paid",             cls: "text-emerald-400" },
  failed:   { label: "Failed",           cls: "text-destructive" },
  refunded: { label: "Refunded",         cls: "text-blue-400"   },
} as const;

// ── Simple QR visual ──────────────────────────────────────────

function BookingQR({ code }: { code: string }) {
  return (
    <div className="inline-flex flex-col items-center gap-2 p-4 rounded-2xl bg-white border border-border">
      <div className="grid grid-cols-8 gap-px">
        {Array.from({ length: 64 }).map((_, i) => {
          const dark = (code.charCodeAt(i % code.length) * (i + 1) * 31) % 3 === 0;
          return (
            <div key={i} className={cn("w-3.5 h-3.5 rounded-sm", dark ? "bg-black" : "bg-gray-100")} />
          );
        })}
      </div>
      <p className="text-xs font-mono text-black font-bold tracking-widest">{code}</p>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────

export default function BookingDetailPage() {
  const params  = useParams();
  const router  = useRouter();
  const { profile } = useProfile();

  const bookingId = params.bookingId as Id<"bookings">;

  // Real-time reactive queries — Convex pushes updates when payment confirms
  const booking  = useQuery(api.bookings.getBooking,   { bookingId });
  const schedule = useQuery(
    api.schedules.getSchedule,
    booking?.scheduleId ? { scheduleId: booking.scheduleId } : "skip",
  );
  const route = useQuery(
    api.routes.getRoute,
    schedule?.routeId ? { routeId: schedule.routeId } : "skip",
  );

  const cancelMutation  = useMutation(api.bookings.cancelBooking);
  const [cancelling, setCancelling] = React.useState(false);
  const [showQR,     setShowQR]     = React.useState(false);

  const handleCancel = async () => {
    if (!confirm("Cancel this booking? This action cannot be undone.")) return;
    setCancelling(true);
    try {
      await cancelMutation({ bookingId });
      toast.success("Booking cancelled", {
        description: "Your booking has been successfully cancelled.",
      });
    } catch (err) {
      toast.error("Could not cancel booking", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setCancelling(false);
    }
  };

  // ── Loading / error states ────────────────────────────────────

  if (booking === undefined) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  if (booking === null) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <AlertCircle className="size-10 text-muted-foreground mx-auto mb-4 opacity-40" />
        <h2 className="font-bold text-foreground mb-2">Booking not found</h2>
        <p className="text-sm text-muted-foreground mb-6">
          This booking doesn't exist or you don't have permission to view it.
        </p>
        <Link href="/user/bookings"
          className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
          <ArrowLeft className="size-3.5" /> Back to my bookings
        </Link>
      </div>
    );
  }

  const bStatus   = BOOKING_STATUS[booking.status as keyof typeof BOOKING_STATUS]  ?? BOOKING_STATUS.pending;
  const pStatus   = PAYMENT_STATUS[booking.paymentStatus as keyof typeof PAYMENT_STATUS];
  const StatusIcon = bStatus.icon;
  const canCancel  = ["pending", "confirmed"].includes(booking.status);
  const needsPay   = booking.status === "pending" && booking.paymentStatus !== "paid";

  const bookedOn = new Date(booking.createdAt).toLocaleDateString("en-KE", {
    weekday: "short", year: "numeric", month: "short", day: "numeric",
  });

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-4 animate-in fade-in duration-400">

      {/* ── Top bar ── */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors shrink-0"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
            Ticket
          </h1>
          <p className="text-xs text-muted-foreground font-mono">{booking.bookingCode}</p>
        </div>
        <span className={cn(
          "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold border shrink-0",
          bStatus.cls,
        )}>
          <StatusIcon className="size-3" />
          {bStatus.label}
        </span>
      </div>

      {/* ── Payment required banner ── */}
      {needsPay && (
        <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-amber-400/10 border border-amber-400/30">
          <div className="flex items-center gap-3 min-w-0">
            <AlertCircle className="size-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-400">Payment required</p>
              <p className="text-xs text-muted-foreground">
                Pay via M-Pesa to confirm your seat
              </p>
            </div>
          </div>
          <PayNowButton
            bookingId={booking._id}
            bookingCode={booking.bookingCode}
            amount={booking.totalAmount}
            defaultPhone={profile?.phone ?? ""}
            variant="default"
          />
        </div>
      )}

      {/* ── Route card ── */}
      {(route || schedule) && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <MapPin className="size-3.5 text-primary" /> Route
          </p>
          {route ? (
            <>
              <div
                className="flex items-center gap-3 text-xl font-black text-foreground mb-2"
                style={{ fontFamily: "var(--font-syne)" }}
              >
                <span>{route.origin}</span>
                <span className="text-primary text-base">→</span>
                <span>{route.destination}</span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="capitalize bg-muted px-2 py-0.5 rounded-lg">{route.vehicleType}</span>
                <span className="flex items-center gap-1"><Bus className="size-3" />{route.distanceKm} km</span>
                <span className="flex items-center gap-1"><Clock className="size-3" />
                  {Math.floor(route.durationMinutes / 60)}h
                  {route.durationMinutes % 60 > 0 ? ` ${route.durationMinutes % 60}m` : ""}
                </span>
                {route.stops.length > 0 && (
                  <span>{route.stops.length} stop{route.stops.length !== 1 ? "s" : ""}</span>
                )}
              </div>
            </>
          ) : (
            <div className="h-4 w-48 bg-muted rounded animate-pulse" />
          )}
          {schedule && (
            <div className="mt-3 pt-3 border-t border-border grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Departure</p>
                <p className="font-bold text-foreground">{schedule.departureTime}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Arrival</p>
                <p className="font-bold text-foreground">{schedule.arrivalTime}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Passengers ── */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <Users className="size-3.5 text-primary" />
          Passengers ({booking.passengers.length})
        </p>
        <div className="space-y-2">
          {booking.passengers.map((p, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User className="size-3.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{p.name}</p>
                {p.idNumber && (
                  <p className="text-xs text-muted-foreground font-mono">ID: {p.idNumber}</p>
                )}
              </div>
              {p.seatNumber && (
                <span className="text-xs font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-lg shrink-0">
                  Seat {p.seatNumber}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Payment summary ── */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <CreditCard className="size-3.5 text-primary" /> Payment
        </p>
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Total</p>
            <p className="font-black text-primary text-xl" style={{ fontFamily: "var(--font-syne)" }}>
              KES {booking.totalAmount.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Payment Status</p>
            <p className={cn("font-semibold", pStatus?.cls)}>
              {pStatus?.label ?? booking.paymentStatus}
            </p>
          </div>
          {booking.paymentMethod && (
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Method</p>
              <p className="font-medium capitalize text-foreground">{booking.paymentMethod}</p>
            </div>
          )}
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Booked On</p>
            <p className="font-medium text-foreground text-xs">{bookedOn}</p>
          </div>
          {booking.discountAmount && booking.discountAmount > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Discount</p>
              <p className="font-semibold text-emerald-400">
                −KES {booking.discountAmount.toLocaleString()}
              </p>
            </div>
          )}
          {booking.promoCode && (
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Promo Code</p>
              <p className="font-mono font-bold text-emerald-400">{booking.promoCode}</p>
            </div>
          )}
          {booking.paymentReference && (
            <div className="col-span-2">
              <p className="text-xs text-muted-foreground mb-0.5 flex items-center gap-1">
                <Receipt className="size-3" /> M-Pesa Receipt
              </p>
              <p className="font-mono font-bold text-emerald-400 text-sm">
                {booking.paymentReference}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── QR Code ── */}
      {showQR && (
        <div className="rounded-2xl border border-border bg-card p-5 flex flex-col items-center gap-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Boarding Pass
          </p>
          <BookingQR code={booking.bookingCode} />
          <p className="text-xs text-muted-foreground text-center max-w-[220px]">
            Show this to the driver when boarding your vehicle
          </p>
        </div>
      )}

      {/* ── Notes ── */}
      {booking.notes && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Notes</p>
          <p className="text-sm text-foreground">{booking.notes}</p>
        </div>
      )}

      {/* ── Action buttons ── */}
      <div className="flex flex-wrap gap-2 pb-6">
        <button
          onClick={() => setShowQR(!showQR)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
        >
          <QrCode className="size-4" />
          {showQR ? "Hide QR" : "Show QR"}
        </button>

        <button
          onClick={() => toast.info("PDF export coming soon")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
        >
          <Download className="size-4" />
          Download Ticket
        </button>

        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-destructive/40 text-destructive text-sm font-medium hover:bg-destructive/10 transition-colors disabled:opacity-50 ml-auto"
          >
            {cancelling
              ? <Loader2 className="size-4 animate-spin" />
              : <XCircle className="size-4" />}
            Cancel Booking
          </button>
        )}
      </div>
    </div>
  );
}
