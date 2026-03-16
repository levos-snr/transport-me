"use client";
/**
 * app/(dashboard)/admin/reports/page.tsx → /admin/reports
 */
import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { BarChart3, TrendingUp, Users, Ticket, Download, Loader2, DollarSign, Bus, Map, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { useConvexAuth } from "convex/react";
import { toast } from "sonner";

export default function AdminReportsPage() {
  const { isAuthenticated } = useConvexAuth();
  const stats  = useQuery(api.admin.getDashboardStats, !isAuthenticated ? "skip" : {});
  const recent = useQuery(api.admin.getRecentBookings, !isAuthenticated ? "skip" : { limit: 50 });

  const isLoading = !stats;
  const maxRevenue = stats ? Math.max(...stats.monthlyRevenue.map(m => m.value), 1) : 1;

  // Compute report figures from real data
  const completedBookings = (recent ?? []).filter(b => b.status === "completed").length;
  const cancelledBookings = (recent ?? []).filter(b => b.status === "cancelled").length;
  const paidBookings      = (recent ?? []).filter(b => b.paymentStatus === "paid").length;

  const SUMMARY_CARDS = [
    { label: "Total Revenue",      value: stats ? `KES ${stats.totalRevenue.toLocaleString()}` : "—",  icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Active Bookings",    value: stats ? String(stats.activeBookings) : "—",                  icon: Ticket,     color: "text-blue-400",    bg: "bg-blue-400/10"    },
    { label: "Total Users",        value: stats ? String(stats.totalUsers) : "—",                      icon: Users,      color: "text-purple-400",  bg: "bg-purple-400/10"  },
    { label: "Active Routes",      value: stats ? String(stats.activeRoutes) : "—",                    icon: Map,        color: "text-primary",     bg: "bg-primary/10"     },
    { label: "Pending Drivers",    value: stats ? String(stats.pendingDrivers) : "—",                  icon: Bus,        color: "text-amber-400",   bg: "bg-amber-400/10"   },
    { label: "This Month Revenue", value: stats ? `KES ${(stats.monthlyRevenue.at(-1)?.value ?? 0).toLocaleString()}` : "—", icon: TrendingUp, color: "text-primary", bg: "bg-primary/10" },
  ];

  const handleExport = (type: string) => {
    toast.info(`Exporting ${type} report…`, { description: "CSV download coming soon" });
  };

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Reports</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-KE", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {["Bookings", "Revenue", "Users"].map(type => (
            <button key={type} onClick={() => handleExport(type)}
              className="flex items-center gap-2 px-3 py-2 border border-border rounded-xl text-xs font-medium hover:bg-muted transition-colors">
              <Download className="size-3.5" /> Export {type}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="rounded-2xl border border-border bg-card p-5 h-28 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {SUMMARY_CARDS.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-5">
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center mb-4", bg)}>
                <Icon className={cn("size-4", color)} />
              </div>
              <p className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Revenue chart */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="size-4 text-primary" /> Monthly Revenue
          </h2>
          <span className="text-xs text-muted-foreground">Last 6 months</span>
        </div>
        {isLoading ? (
          <div className="h-48 bg-muted/30 rounded-xl animate-pulse" />
        ) : (
          <div className="flex items-end gap-3 h-48">
            {stats!.monthlyRevenue.map(({ month, value }, i) => {
              const h = Math.max((value / maxRevenue) * 100, value > 0 ? 4 : 0);
              const isLast = i === stats!.monthlyRevenue.length - 1;
              return (
                <div key={month} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-xs text-primary font-bold">
                    {value > 0 ? `${(value/1000).toFixed(0)}K` : ""}
                  </span>
                  <div className="relative w-full flex items-end justify-center" style={{ height: "140px" }}>
                    <div className={cn("w-full rounded-t-lg transition-all duration-700", isLast ? "bg-primary" : "bg-primary/30")}
                      style={{ height: `${h}%` }} title={`KES ${value.toLocaleString()}`} />
                  </div>
                  <span className="text-xs text-muted-foreground">{month}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking breakdown */}
      {recent && recent.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-6">
          {/* Status breakdown */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-bold text-foreground mb-4 text-sm">Booking Status (Recent 50)</h2>
            <div className="space-y-3">
              {[
                { label: "Confirmed", count: (recent).filter(b => b.status === "confirmed").length, color: "bg-emerald-400" },
                { label: "Pending",   count: (recent).filter(b => b.status === "pending").length,   color: "bg-amber-400"   },
                { label: "Completed", count: completedBookings,                                       color: "bg-blue-400"    },
                { label: "Cancelled", count: cancelledBookings,                                       color: "bg-destructive" },
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-24 shrink-0">
                    <p className="text-xs text-muted-foreground">{label}</p>
                  </div>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all duration-500", color)}
                      style={{ width: recent.length ? `${(count / recent.length) * 100}%` : "0%" }} />
                  </div>
                  <span className="text-xs font-bold text-foreground w-8 text-right">{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment breakdown */}
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-bold text-foreground mb-4 text-sm">Payment Status (Recent 50)</h2>
            <div className="space-y-3">
              {[
                { label: "Paid",     count: paidBookings,                                                     color: "bg-emerald-400" },
                { label: "Pending",  count: (recent).filter(b => b.paymentStatus === "pending").length,  color: "bg-amber-400"   },
                { label: "Failed",   count: (recent).filter(b => b.paymentStatus === "failed").length,   color: "bg-destructive" },
                { label: "Refunded", count: (recent).filter(b => b.paymentStatus === "refunded").length, color: "bg-blue-400"    },
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-24 shrink-0"><p className="text-xs text-muted-foreground">{label}</p></div>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all duration-500", color)}
                      style={{ width: recent.length ? `${(count / recent.length) * 100}%` : "0%" }} />
                  </div>
                  <span className="text-xs font-bold text-foreground w-8 text-right">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
