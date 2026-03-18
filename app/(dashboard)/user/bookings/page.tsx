"use client";
/**
 * app/(dashboard)/user/bookings/page.tsx
 * Kitui Travellers — My Bookings
 * Shows all bookings with status, QR code, and review capability.
 * Review button appears only when booking is "completed".
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Loader2, QrCode, Star, Bus, MapPin, Calendar, X, Check,
  ChevronDown, ChevronUp, XCircle, Clock, CheckCircle2, AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";

// ── QR code — simple SVG representation (TODO: replace with react-qr-code) ──
// TODO: Install react-qr-code: `bun add react-qr-code`
// Then replace this with: import QRCode from "react-qr-code"; → <QRCode value={bookingCode} size={160} />
function BookingQR({ code }: { code: string }) {
  const chars = code.split("");
  return (
    <div className="flex flex-col items-center gap-2 p-4 bg-white rounded-2xl border border-border">
      <div className="w-32 h-32 grid grid-cols-8 gap-px bg-white" aria-label={`QR code for booking ${code}`}>
        {/* Placeholder QR — deterministic squares based on booking code hash */}
        {Array.from({ length: 64 }).map((_, i) => {
          const charCode = chars[i % chars.length]?.charCodeAt(0) ?? 0;
          const filled = ((charCode * (i + 1) * 7) % 17) < 9;
          return <div key={i} className={cn("w-full h-full", filled ? "bg-foreground" : "bg-white")} />;
        })}
      </div>
      <p className="font-mono text-xs font-black text-foreground tracking-widest">{code}</p>
      <p className="text-[10px] text-muted-foreground text-center">Show to conductor at boarding</p>
      {/* TODO: Replace placeholder above with: */}
      {/* import QRCode from "react-qr-code"; */}
      {/* <QRCode value={code} size={128} /> */}
    </div>
  );
}

// ── Review modal ──────────────────────────────────────────────
function ReviewModal({ bookingId, bookingCode, onClose }: {
  bookingId: Id<"bookings">;
  bookingCode: string;
  onClose: () => void;
}) {
  const createReview = useMutation(api.reviews.createReview);
  const [rating, setRating] = React.useState(5);
  const [hover,  setHover]  = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [saving, setSaving]   = React.useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createReview({ bookingId, rating, comment: comment.trim() || undefined });
      toast.success("Review submitted — thank you! ✓");
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit review");
    } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-card border border-border rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-bold text-foreground text-sm">Rate Your Journey</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted"><X className="size-4 text-muted-foreground" /></button>
        </div>
        <form onSubmit={submit} className="p-5 space-y-4">
          <p className="text-xs text-muted-foreground">Booking: <span className="font-mono font-bold text-foreground">{bookingCode}</span></p>
          {/* Star selector */}
          <div className="flex justify-center gap-2">
            {[1,2,3,4,5].map((n) => (
              <button key={n} type="button"
                onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
                onClick={() => setRating(n)}
                className="p-1 transition-transform hover:scale-110">
                <Star className={cn("size-8 transition-colors",
                  n <= (hover || rating)
                    ? "text-amber-400 fill-amber-400"
                    : "text-muted-foreground/30")} />
              </button>
            ))}
          </div>
          <p className="text-center text-xs font-medium text-muted-foreground">
            {["","Poor","Fair","Good","Very Good","Excellent"][rating]}
          </p>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3}
            placeholder="Share your experience (optional)…"
            className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 h-10 rounded-xl border border-border text-sm hover:bg-muted">Skip</button>
            <button type="submit" disabled={saving}
              className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-70">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Star className="size-4" />}
              Submit Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Status config ─────────────────────────────────────────────
const STATUS_CONFIG = {
  pending:   { color: "bg-amber-400/10 text-amber-400",     icon: Clock,         label: "Pending Payment" },
  confirmed: { color: "bg-blue-400/10 text-blue-400",       icon: CheckCircle2,  label: "Confirmed" },
  completed: { color: "bg-emerald-400/10 text-emerald-400", icon: CheckCircle2,  label: "Completed" },
  cancelled: { color: "bg-muted text-muted-foreground",     icon: XCircle,       label: "Cancelled" },
  refunded:  { color: "bg-purple-400/10 text-purple-400",   icon: AlertCircle,   label: "Refunded" },
};

// ── Booking card ──────────────────────────────────────────────
function BookingCard({ booking }: { booking: any }) {
  const [expanded, setExpanded] = React.useState(false);
  const [showReview, setShowReview] = React.useState(false);
  const cancelMut = useMutation(api.bookings.cancelBooking);
  const [cancelling, setCancelling] = React.useState(false);

  const schedule = useQuery(
    api.schedules.getSchedule,
    expanded ? { scheduleId: booking.scheduleId } : "skip",
  );
  const route = useQuery(
    api.routes.getRoute,
    expanded && schedule?.routeId ? { routeId: schedule.routeId } : "skip",
  );
  const existingReview = useQuery(
    api.reviews.getReviewForBooking,
    { bookingId: booking._id },
  );

  const statusCfg = STATUS_CONFIG[booking.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.pending;
  const StatusIcon = statusCfg.icon;

  const doCancel = async () => {
    if (!confirm("Cancel this booking? This cannot be undone.")) return;
    setCancelling(true);
    try {
      await cancelMut({ bookingId: booking._id });
      toast.success("Booking cancelled");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
    finally { setCancelling(false); }
  };

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <Bus className="size-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-mono font-black text-sm text-primary">{booking.bookingCode}</p>
            <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1", statusCfg.color)}>
              <StatusIcon className="size-2.5" />{statusCfg.label}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {booking.passengers.length} passenger{booking.passengers.length !== 1 ? "s" : ""} ·{" "}
            <span className="font-medium text-foreground">KES {booking.totalAmount.toLocaleString()}</span>
            {" "}· {new Date(booking.createdAt).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {booking.status === "completed" && !existingReview && (
            <button onClick={() => setShowReview(true)}
              className="p-1.5 rounded-xl bg-amber-400/10 text-amber-400 hover:bg-amber-400/20 transition-colors">
              <Star className="size-4" />
            </button>
          )}
          <button onClick={() => setExpanded((e) => !e)} className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground">
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div className="border-t border-border p-4 space-y-4">
          {/* QR code */}
          {(booking.status === "confirmed" || booking.status === "completed") && (
            <div className="flex justify-center">
              <BookingQR code={booking.bookingCode} />
            </div>
          )}

          {/* Route info */}
          {schedule && route && (
            <div className="rounded-xl border border-border bg-muted/20 p-3 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <MapPin className="size-3.5 text-primary shrink-0" />
                <span className="font-medium text-foreground">{route.origin} → {route.destination}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="size-3.5 shrink-0" />
                <span>{schedule.departureTime} → {schedule.arrivalTime}</span>
              </div>
            </div>
          )}

          {/* Passengers */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Passengers</p>
            <div className="space-y-1.5">
              {booking.passengers.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{p.name}</span>
                  <div className="flex items-center gap-2">
                    {p.idNumber && <span className="text-xs text-muted-foreground font-mono">{p.idNumber}</span>}
                    {p.seatNumber && (
                      <span className="text-xs font-mono font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                        Seat {p.seatNumber}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment */}
          {booking.paymentReference && (
            <div className="text-xs text-muted-foreground flex items-center justify-between">
              <span>M-Pesa Receipt:</span>
              <span className="font-mono font-bold text-emerald-400">{booking.paymentReference}</span>
            </div>
          )}

          {/* Existing review */}
          {existingReview && (
            <div className="rounded-xl border border-border bg-muted/20 p-3">
              <p className="text-xs font-semibold text-muted-foreground mb-1.5">Your Review</p>
              <div className="flex gap-0.5 mb-1">
                {[1,2,3,4,5].map((n) => (
                  <Star key={n} className={cn("size-3.5", n <= existingReview.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30")} />
                ))}
              </div>
              {existingReview.comment && <p className="text-xs text-foreground">{existingReview.comment}</p>}
            </div>
          )}

          {/* Actions */}
          {["pending", "confirmed"].includes(booking.status) && (
            <button onClick={doCancel} disabled={cancelling}
              className="w-full h-9 rounded-xl border border-destructive/30 text-destructive text-xs font-medium hover:bg-destructive/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
              {cancelling ? <Loader2 className="size-3.5 animate-spin" /> : <XCircle className="size-3.5" />}
              Cancel Booking
            </button>
          )}
          {booking.status === "completed" && !existingReview && (
            <button onClick={() => setShowReview(true)}
              className="w-full h-9 rounded-xl bg-amber-400/10 text-amber-400 text-xs font-bold hover:bg-amber-400/20 transition-colors flex items-center justify-center gap-2">
              <Star className="size-3.5" /> Rate This Journey
            </button>
          )}
        </div>
      )}

      {showReview && (
        <ReviewModal bookingId={booking._id} bookingCode={booking.bookingCode} onClose={() => setShowReview(false)} />
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────
export default function UserBookingsPage() {
  const { isAuthenticated } = useConvexAuth();
  const bookings = useQuery(api.bookings.getMyBookings, !isAuthenticated ? "skip" : {});
  const [statusFilter, setStatusFilter] = React.useState("all");

  const filtered = (bookings ?? []).filter((b: any) =>
    statusFilter === "all" || b.status === statusFilter,
  );

  return (
    <div className="p-5 lg:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>My Bookings</h1>
        <p className="text-sm text-muted-foreground">
          {bookings ? `${bookings.length} booking${bookings.length !== 1 ? "s" : ""}` : "Loading…"}
        </p>
      </div>

      {/* Filter tabs */}
      <div className="flex overflow-x-auto rounded-xl border border-input bg-background shrink-0 w-full">
        {["all","confirmed","completed","pending","cancelled"].map((f) => (
          <button key={f} onClick={() => setStatusFilter(f)}
            className={cn("px-3 sm:px-4 h-10 text-xs capitalize transition-colors whitespace-nowrap flex-1",
              statusFilter === f ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground")}>
            {f}
          </button>
        ))}
      </div>

      {bookings === undefined ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="size-6 text-primary animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-2xl">
          <Bus className="size-7 text-muted-foreground mx-auto mb-2 opacity-40" />
          <p className="text-sm text-muted-foreground">
            {statusFilter !== "all" ? `No ${statusFilter} bookings` : "No bookings yet"}
          </p>
          {statusFilter === "all" && (
            <Link href="/routes" className="inline-block mt-3 px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-xl hover:bg-primary/90 transition-colors">
              Browse Routes
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b: any) => <BookingCard key={b._id} booking={b} />)}
        </div>
      )}
    </div>
  );
}
