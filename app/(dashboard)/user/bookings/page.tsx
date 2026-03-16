"use client";

/**
 * app/(dashboard)/user/bookings/page.tsx
 * → URL: /user/bookings
 *
 * Updated to show "Pay via M-Pesa" button for pending bookings.
 */

import React from "react";
import {
  Ticket, Search, Download, ArrowRight, Clock, Bus,
  QrCode, XCircle, CheckCircle2, Loader2, CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useMyBookings } from "@/hooks/use-bookings";
import { useProfile } from "@/hooks/use-profile";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { PayNowButton } from "@/components/payment/PayNowButton";

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "refunded";

const STATUS_CONFIG: Record<
  BookingStatus,
  { label: string; className: string; icon: React.ElementType }
> = {
  confirmed: { label: "Confirmed", className: "bg-emerald-400/10 text-emerald-400", icon: CheckCircle2 },
  completed: { label: "Completed", className: "bg-blue-400/10 text-blue-400",       icon: CheckCircle2 },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive", icon: XCircle     },
  pending:   { label: "Pending",   className: "bg-amber-400/10 text-amber-400",     icon: Clock       },
  refunded:  { label: "Refunded",  className: "bg-muted text-muted-foreground",     icon: XCircle     },
};

const FILTER_TABS: Array<{ value: string; label: string }> = [
  { value: "all",       label: "All"       },
  { value: "confirmed", label: "Confirmed" },
  { value: "pending",   label: "Pending"   },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function UserBookingsPage() {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  const { profile } = useProfile();
  const { bookings, isLoading, cancelBooking } = useMyBookings();

  const filtered = bookings.filter((b) => {
    const matchesSearch = b.bookingCode.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCancel = async (bookingId: Id<"bookings">) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await cancelBooking(bookingId);
    } catch {
      // toast already shown by hook
    }
  };

  const handleDownloadPdf = (bookingCode: string) => {
    toast.info("PDF generation coming soon", {
      description: `Ticket ${bookingCode}`,
    });
  };

  const handleShowQr = (bookingCode: string) => {
    toast.info("QR code", { description: `Booking code: ${bookingCode}` });
  };

  return (
    <div className="p-5 lg:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl font-black text-foreground"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            My Bookings
          </h1>
          {!isLoading && (
            <p className="text-sm text-muted-foreground">
              {bookings.length} booking{bookings.length !== 1 ? "s" : ""} total
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/user/spending"
            className="shrink-0 flex items-center gap-1.5 px-3 py-2 border border-border text-foreground rounded-xl text-xs font-medium hover:bg-muted transition-colors"
          >
            <CreditCard className="size-3.5" />
            Spending
          </Link>
          <Link
            href="/routes"
            className="shrink-0 flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors"
          >
            + New Booking
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by booking code…"
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>
        <div className="flex rounded-xl border border-input overflow-hidden shrink-0">
          {FILTER_TABS.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value)}
              className={cn(
                "px-3 h-10 text-xs capitalize transition-colors whitespace-nowrap",
                statusFilter === value
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted text-muted-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      )}

      {/* Booking cards */}
      {!isLoading && (
        <div className="space-y-3">
          {filtered.map((booking) => {
            const cfg = STATUS_CONFIG[booking.status as BookingStatus];
            const StatusIcon = cfg?.icon ?? CheckCircle2;
            const createdDate = new Date(booking.createdAt).toLocaleDateString("en-KE", {
              year: "numeric", month: "short", day: "numeric",
            });
            const isPendingPayment =
              booking.status === "pending" && booking.paymentStatus !== "paid";

            return (
              <div
                key={booking._id}
                className={cn(
                  "rounded-2xl border bg-card p-5 transition-colors",
                  isPendingPayment
                    ? "border-amber-400/30 bg-amber-400/5"
                    : "border-border hover:border-primary/20",
                )}
              >
                {/* Pay Now banner for pending payment */}
                {isPendingPayment && (
                  <div className="flex items-center justify-between gap-2 mb-4 p-3 rounded-xl bg-amber-400/10 border border-amber-400/20">
                    <div className="flex items-center gap-2">
                      <Clock className="size-3.5 text-amber-400 shrink-0" />
                      <span className="text-xs text-amber-400 font-medium">
                        Payment required to confirm this booking
                      </span>
                    </div>
                    <PayNowButton
                      bookingId={booking._id}
                      bookingCode={booking.bookingCode}
                      amount={booking.totalAmount}
                      defaultPhone={profile?.phone ?? ""}
                      variant="compact"
                    />
                  </div>
                )}

                {/* Top row */}
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div>
                    <p className="text-xs font-mono text-muted-foreground mb-1 tracking-wider">
                      {booking.bookingCode}
                    </p>
                    <p className="font-bold text-foreground text-sm">
                      {booking.passengers.length} passenger{booking.passengers.length > 1 ? "s" : ""}
                      {booking.passengers[0]?.name && (
                        <span className="font-normal text-muted-foreground ml-1">
                          — {booking.passengers[0].name}
                          {booking.passengers.length > 1 && ` +${booking.passengers.length - 1}`}
                        </span>
                      )}
                    </p>
                  </div>
                  <span className={cn(
                    "shrink-0 flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium",
                    cfg?.className,
                  )}>
                    <StatusIcon className="size-3" />
                    {cfg?.label}
                  </span>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Booked on</p>
                    <p className="text-sm font-medium text-foreground">{createdDate}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Passengers</p>
                    <p className="text-sm font-medium text-foreground">{booking.passengers.length}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Payment</p>
                    <span className={cn(
                      "text-xs px-2 py-0.5 rounded-full font-medium",
                      booking.paymentStatus === "paid"
                        ? "bg-emerald-400/10 text-emerald-400"
                        : booking.paymentStatus === "refunded"
                        ? "bg-blue-400/10 text-blue-400"
                        : "bg-amber-400/10 text-amber-400",
                    )}>
                      {booking.paymentStatus}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Total</p>
                    <p
                      className="text-sm font-black text-primary"
                      style={{ fontFamily: "var(--font-syne)" }}
                    >
                      KES {booking.totalAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* M-Pesa receipt */}
                {booking.paymentReference && (
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 mb-3">
                    <CheckCircle2 className="size-3" />
                    <span>M-Pesa receipt:</span>
                    <span className="font-mono font-semibold">{booking.paymentReference}</span>
                  </div>
                )}

                {/* Promo discount */}
                {booking.discountAmount && (
                  <p className="text-xs text-emerald-400 mb-3 flex items-center gap-1">
                    <span>Promo applied:</span>
                    <span className="font-semibold">−KES {booking.discountAmount.toLocaleString()}</span>
                    {booking.promoCode && <span className="font-mono">({booking.promoCode})</span>}
                  </p>
                )}

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-border">
                  <button
                    onClick={() => handleShowQr(booking.bookingCode)}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
                  >
                    <QrCode className="size-3" />
                    QR Code
                  </button>
                  <button
                    onClick={() => handleDownloadPdf(booking.bookingCode)}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
                  >
                    <Download className="size-3" />
                    PDF
                  </button>

                  {/* Pay via M-Pesa — only for unpaid bookings */}
                  {isPendingPayment && (
                    <PayNowButton
                      bookingId={booking._id}
                      bookingCode={booking.bookingCode}
                      amount={booking.totalAmount}
                      defaultPhone={profile?.phone ?? ""}
                      variant="outline"
                      className="ml-auto"
                    />
                  )}

                  {/* Cancel — only for pending/confirmed and not yet paid */}
                  {(booking.status === "confirmed" || booking.status === "pending") && (
                    <button
                      onClick={() => handleCancel(booking._id)}
                      className={cn(
                        "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors",
                        !isPendingPayment && "ml-auto",
                      )}
                    >
                      <XCircle className="size-3" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {!isLoading && filtered.length === 0 && (
            <div className="text-center py-12 border border-dashed border-border rounded-2xl">
              <Ticket className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="font-semibold text-foreground mb-1">
                {search || statusFilter !== "all" ? "No matching bookings" : "No bookings yet"}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                {search || statusFilter !== "all"
                  ? "Try adjusting your search or filter."
                  : "Browse routes and book your first trip."}
              </p>
              {!search && statusFilter === "all" && (
                <Link href="/routes" className="inline-flex items-center gap-2 text-sm text-primary hover:underline">
                  Browse routes →
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
