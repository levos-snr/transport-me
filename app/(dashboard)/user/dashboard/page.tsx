"use client";

/**
 * app/(dashboard)/user/dashboard/page.tsx
 * → URL: /user/dashboard
 *
 * Updated with M-Pesa payment integration:
 *  - "Pay via M-Pesa" button on pending bookings
 *  - Spending summary card
 */

import { Ticket, Map, Star, Clock, ArrowRight, Plus, Bus, Loader2, TrendingUp, Wallet } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useProfile } from "@/hooks/use-profile";
import { useMyBookings } from "@/hooks/use-bookings";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PayNowButton } from "@/components/payment/PayNowButton";

const STATUS_CONFIG = {
  confirmed: "bg-emerald-400/10 text-emerald-400",
  pending:   "bg-amber-400/10 text-amber-400",
  completed: "bg-blue-400/10 text-blue-400",
  cancelled: "bg-destructive/10 text-destructive",
  refunded:  "bg-muted text-muted-foreground",
} as const;

export default function UserDashboard() {
  const { profile, isLoading: profileLoading, user } = useProfile();
  const { bookings, isLoading: bookingsLoading } = useMyBookings();
  const spendingSummary = useQuery(api.payments.getMySpendingSummary);

  const firstName = user?.name?.split(" ")[0] ?? "there";

  const upcomingBookings = bookings
    .filter((b) => b.status === "confirmed" || b.status === "pending")
    .slice(0, 3);

  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const thisMonthCount = bookings.filter((b) => {
    const d = new Date(b.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const QUICK_STATS = [
    { label: "Total Trips",   value: bookingsLoading ? "—" : String(bookings.length),        icon: Bus,    color: "text-primary",     bg: "bg-primary/10"     },
    { label: "This Month",    value: bookingsLoading ? "—" : String(thisMonthCount),          icon: Ticket, color: "text-blue-400",    bg: "bg-blue-400/10"    },
    { label: "Completed",     value: bookingsLoading ? "—" : String(completedCount),          icon: Star,   color: "text-amber-400",   bg: "bg-amber-400/10"   },
    { label: "Active",        value: bookingsLoading ? "—" : String(upcomingBookings.length), icon: Clock,  color: "text-emerald-400", bg: "bg-emerald-400/10" },
  ];

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-5 lg:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
            Hi, {firstName} 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Welcome back to TransportMe.</p>
        </div>
        <Link
          href="/routes"
          className="shrink-0 flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
        >
          <Plus className="size-3.5" />
          Book Trip
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {QUICK_STATS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4">
            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-3", bg)}>
              <Icon className={cn("size-4", color)} />
            </div>
            <p className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
              {value}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Spending summary */}
      {spendingSummary && spendingSummary.totalSpent > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center">
                <Wallet className="size-3.5 text-primary" />
              </div>
              <h2 className="font-bold text-foreground text-sm">M-Pesa Spending</h2>
            </div>
            <Link href="/user/spending" className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1">
              Details <ArrowRight className="size-3" />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Total Spent</p>
              <p className="font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                KES {spendingSummary.totalSpent.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">This Month</p>
              <p className="font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                KES {spendingSummary.thisMonth.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Trips Paid</p>
              <p className="font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                {spendingSummary.transactionCount}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Upcoming trips */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-foreground">Upcoming Trips</h2>
          <Link href="/user/bookings" className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1 transition-colors">
            All bookings <ArrowRight className="size-3" />
          </Link>
        </div>

        {bookingsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="size-5 text-primary animate-spin" />
          </div>
        ) : upcomingBookings.length > 0 ? (
          <div className="space-y-3">
            {upcomingBookings.map((booking) => {
              const isPendingPayment =
                booking.status === "pending" && booking.paymentStatus !== "paid";

              return (
                <div
                  key={booking._id}
                  className={cn(
                    "rounded-2xl border bg-card p-5 transition-colors",
                    isPendingPayment
                      ? "border-amber-400/30"
                      : "border-border hover:border-primary/20",
                  )}
                >
                  <div className="flex items-start justify-between mb-3 gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-muted-foreground mb-1">{booking.bookingCode}</p>
                      <p className="font-bold text-foreground text-sm">
                        {booking.passengers.length} passenger{booking.passengers.length > 1 ? "s" : ""}
                      </p>
                    </div>
                    <span className={cn(
                      "shrink-0 text-xs px-2.5 py-1 rounded-full capitalize font-medium",
                      STATUS_CONFIG[booking.status as keyof typeof STATUS_CONFIG],
                    )}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                    <Clock className="size-3" />
                    {new Date(booking.createdAt).toLocaleDateString("en-KE", {
                      weekday: "short", month: "short", day: "numeric",
                    })}
                    <span className="ml-auto font-bold text-foreground">
                      KES {booking.totalAmount.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-border">
                    <Link
                      href={`/user/bookings/${booking._id}`}
                      className="text-xs px-3 py-1.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors font-medium"
                    >
                      View Ticket
                    </Link>

                    {/* Pay via M-Pesa for pending bookings */}
                    {isPendingPayment && (
                      <PayNowButton
                        bookingId={booking._id}
                        bookingCode={booking.bookingCode}
                        amount={booking.totalAmount}
                        defaultPhone={profile?.phone ?? ""}
                        variant="compact"
                      />
                    )}

                    {booking.status === "confirmed" && (
                      <button className="text-xs px-3 py-1.5 rounded-lg border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors font-medium">
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-border rounded-2xl">
            <Bus className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="font-semibold text-foreground mb-1">No upcoming trips</p>
            <p className="text-sm text-muted-foreground mb-5">Browse routes and book your first journey.</p>
            <Link
              href="/routes"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors"
            >
              <Map className="size-4" />
              Browse Routes
            </Link>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="font-bold text-foreground mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { href: "/routes",         icon: Map,        label: "Book New Trip",   sub: "Browse 50+ routes",  color: "text-primary",     bg: "bg-primary/10"     },
            { href: "/user/bookings",  icon: Ticket,     label: "My Tickets",      sub: "View all bookings",  color: "text-blue-400",    bg: "bg-blue-400/10"    },
            { href: "/user/spending",  icon: Wallet,     label: "My Spending",     sub: "M-Pesa history",     color: "text-emerald-400", bg: "bg-emerald-400/10" },
          ].map(({ href, icon: Icon, label, sub, color, bg }) => (
            <Link key={href} href={href}
              className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/30 hover:bg-muted/30 transition-all group"
            >
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", bg)}>
                <Icon className={cn("size-4", color)} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{sub}</p>
              </div>
              <ArrowRight className="size-4 text-muted-foreground ml-auto shrink-0 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
