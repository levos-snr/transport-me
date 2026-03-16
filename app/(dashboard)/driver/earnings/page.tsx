"use client";
/**
 * app/(dashboard)/driver/earnings/page.tsx → /driver/earnings
 *
 * Earnings are FAKED per requirements — B2C (Mpesa business-to-customer
 * payouts) not yet implemented. Shows simulated earning records.
 */
import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConvexAuth } from "convex/react";
import { DollarSign, TrendingUp, Wallet, Clock, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const COMMISSION_RATE = 0.15; // Admin earns 15% commission

// Simulated earning records based on schedule data
function generateFakeEarnings(schedules: any[]) {
  const completedTrips = schedules.filter((s: any) => s.status === "arrived");
  return completedTrips.map((s: any, i: number) => {
    const passengersCarried = s.totalSeats - s.availableSeats;
    const routePrice = s.route?.basePrice ?? 500;
    const gross = passengersCarried * routePrice;
    const adminCommission = Math.round(gross * COMMISSION_RATE);
    const driverEarnings = gross - adminCommission;
    return {
      id: `earn_${s._id}`,
      date: Date.now() - i * 86400000,
      route: `${s.route?.origin ?? "?"} → ${s.route?.destination ?? "?"}`,
      departure: s.departureTime,
      passengers: passengersCarried,
      grossFare: gross,
      commission: adminCommission,
      netEarnings: driverEarnings,
      status: "paid" as const,
    };
  });
}

export default function DriverEarningsPage() {
  const { isAuthenticated } = useConvexAuth();
  const schedules = useQuery(api.schedules.getMySchedules, !isAuthenticated ? "skip" : {});
  const profile   = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});

  const isLoading = schedules === undefined;

  const earnings = React.useMemo(() => {
    if (!schedules) return [];
    return generateFakeEarnings(schedules);
  }, [schedules]);

  const totalEarned    = earnings.reduce((s, e) => s + e.netEarnings, 0);
  const totalTrips     = earnings.length;
  const thisMonthEarned = earnings
    .filter(e => {
      const d = new Date(e.date);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((s, e) => s + e.netEarnings, 0);

  // Fake upcoming payout
  const FAKE_PAYOUT_DATE = new Date();
  FAKE_PAYOUT_DATE.setDate(FAKE_PAYOUT_DATE.getDate() + 7 - FAKE_PAYOUT_DATE.getDay());

  return (
    <div className="p-5 lg:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Earnings</h1>
        <p className="text-sm text-muted-foreground">Your trip earnings after platform commission</p>
      </div>

      {/* B2C notice */}
      <div className="flex items-start gap-3 p-4 rounded-2xl border border-amber-400/20 bg-amber-400/5">
        <AlertCircle className="size-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-400">Payments Coming Soon</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
            M-Pesa B2C (business-to-customer) payouts are being integrated. 
            Earnings shown below are calculated and will be disbursed once B2C is live.
            Platform commission is <strong className="text-foreground">{(COMMISSION_RATE * 100).toFixed(0)}%</strong>.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Total Earned",  value: `KES ${totalEarned.toLocaleString()}`,      icon: Wallet,     color: "text-primary",     bg: "bg-primary/10"     },
          { label: "This Month",    value: `KES ${thisMonthEarned.toLocaleString()}`,   icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10" },
          { label: "Total Trips",   value: String(totalTrips),                          icon: CheckCircle2, color: "text-blue-400",  bg: "bg-blue-400/10"    },
          { label: "Commission",    value: `${(COMMISSION_RATE * 100).toFixed(0)}%`,    icon: DollarSign, color: "text-amber-400",   bg: "bg-amber-400/10"   },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4">
            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-3", bg)}>
              <Icon className={cn("size-4", color)} />
            </div>
            <p className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>{value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Upcoming payout card */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Next Payout</p>
            <p className="text-2xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
              KES {thisMonthEarned.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
              <Clock className="size-3" />
              Scheduled: {FAKE_PAYOUT_DATE.toLocaleDateString("en-KE", { weekday: "short", month: "short", day: "numeric" })} via M-Pesa
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground mb-1">To your number</p>
            <p className="text-sm font-mono font-bold text-foreground">
              {profile?.phone ?? "No phone set"}
            </p>
          </div>
        </div>
      </div>

      {/* Earnings history */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="size-6 text-primary animate-spin" /></div>
      ) : earnings.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-2xl">
          <DollarSign className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="font-semibold text-foreground mb-1">No earnings yet</p>
          <p className="text-sm text-muted-foreground">Complete trips to start earning.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-bold text-foreground text-sm">Trip Earnings History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {["Date","Route","Passengers","Gross Fare","Commission","You Earned","Status"].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground px-5 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {earnings.map(e => (
                  <tr key={e.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(e.date).toLocaleDateString("en-KE", { month: "short", day: "numeric" })}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-foreground font-medium">{e.route}</td>
                    <td className="px-5 py-3.5 text-sm text-foreground">{e.passengers}</td>
                    <td className="px-5 py-3.5 text-sm text-muted-foreground">KES {e.grossFare.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-xs text-amber-400">−KES {e.commission.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-primary">KES {e.netEarnings.toLocaleString()}</td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 font-medium">
                        Pending B2C
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
