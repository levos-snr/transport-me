"use client";

/**
 * app/(dashboard)/admin/dashboard/page.tsx
 * → URL: /admin/dashboard
 */

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Users, Bus, Ticket, TrendingUp, ArrowRight,
  AlertCircle, Clock, BarChart3, Loader2,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import React from "react";

const STATUS_STYLES = {
  confirmed: "bg-emerald-400/10 text-emerald-400",
  pending:   "bg-amber-400/10 text-amber-400",
  cancelled: "bg-destructive/10 text-destructive",
  completed: "bg-blue-400/10 text-blue-400",
  refunded:  "bg-muted text-muted-foreground",
} as const;

export default function AdminDashboard() {
  const profile = useQuery(api.users.getMyProfile);
  const stats   = useQuery(api.admin.getDashboardStats);
  const recent  = useQuery(api.admin.getRecentBookings, { limit: 8 });
  const router  = useRouter();

  React.useEffect(() => {
    if (profile && profile.accountType !== "admin") {
      router.replace("/dashboard");
    }
  }, [profile, router]);

  const isLoading  = stats === undefined || recent === undefined;
  const maxRevenue = stats
    ? Math.max(...stats.monthlyRevenue.map((m) => m.value), 1)
    : 1;

  if (profile === undefined) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {new Date().toLocaleDateString("en-KE", {
              weekday: "long", year: "numeric", month: "long", day: "numeric",
            })}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link href="/admin/reports"
            className="flex items-center gap-2 px-4 py-2 border border-border rounded-xl text-sm hover:bg-muted transition-colors">
            <BarChart3 className="size-4" /> Reports
          </Link>
          <Link href="/admin/routes/new"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors">
            + New Route
          </Link>
        </div>
      </div>

      {/* Stats cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-5 animate-pulse h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Revenue",   value: `KES ${(stats!.totalRevenue / 1000).toFixed(0)}K`, icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10" },
            { label: "Active Bookings", value: String(stats!.activeBookings),                      icon: Ticket,    color: "text-blue-400",    bg: "bg-blue-400/10"    },
            { label: "Total Users",     value: String(stats!.totalUsers),                          icon: Users,     color: "text-purple-400",  bg: "bg-purple-400/10"  },
            { label: "Active Routes",   value: String(stats!.activeRoutes),                        icon: Bus,       color: "text-primary",     bg: "bg-primary/10"     },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-5">
              <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center mb-4", bg)}>
                <Icon className={cn("size-4", color)} />
              </div>
              <p className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                {value}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Revenue chart + quick links */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-foreground">Monthly Revenue</h2>
            <span className="text-xs text-muted-foreground">Last 6 months</span>
          </div>
          {isLoading ? (
            <div className="h-36 bg-muted/30 rounded-xl animate-pulse" />
          ) : (
            <div className="flex items-end gap-3 h-36">
              {stats!.monthlyRevenue.map(({ month, value }, i) => {
                const h = Math.max((value / maxRevenue) * 100, value > 0 ? 4 : 0);
                const isLast = i === stats!.monthlyRevenue.length - 1;
                return (
                  <div key={month} className="flex-1 flex flex-col items-center gap-1.5">
                    <div className="relative w-full flex items-end justify-center" style={{ height: "100px" }}>
                      <div
                        className={cn("w-full rounded-t-lg transition-all duration-700", isLast ? "bg-primary" : "bg-primary/30")}
                        style={{ height: `${h}%` }}
                        title={`KES ${value.toLocaleString()}`}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">{month}</span>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">This month</p>
              <p className="text-lg font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
                {isLoading ? "—" : `KES ${(stats!.monthlyRevenue.at(-1)?.value ?? 0).toLocaleString()}`}
              </p>
            </div>
            <Link href="/admin/reports" className="text-xs text-primary hover:underline flex items-center gap-1">
              Full report <ArrowRight className="size-3" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-bold text-foreground mb-4">Needs Attention</h2>
          <div className="space-y-3">
            {!isLoading && stats!.pendingDrivers > 0 && (
              <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="size-4 text-amber-400" />
                  <span className="text-xs font-semibold text-amber-400">Driver Approvals</span>
                  <span className="ml-auto text-xs bg-amber-400/20 text-amber-400 px-1.5 py-0.5 rounded-full font-bold">
                    {stats!.pendingDrivers}
                  </span>
                </div>
                <Link href="/admin/drivers" className="text-xs text-amber-400 hover:underline mt-1 block">
                  Review applications →
                </Link>
              </div>
            )}
            {[
              { href: "/admin/users",    icon: Users,     label: "Users",      sub: isLoading ? "…" : `${stats!.totalUsers} total`    },
              { href: "/admin/routes",   icon: Bus,       label: "Routes",     sub: isLoading ? "…" : `${stats!.activeRoutes} active`  },
              { href: "/admin/bookings", icon: Ticket,    label: "Bookings",   sub: isLoading ? "…" : `${stats!.activeBookings} active` },
              { href: "/admin/promos",   icon: BarChart3, label: "Promotions", sub: "Manage codes"                                     },
            ].map(({ href, icon: Icon, label, sub }) => (
              <Link key={href} href={href}
                className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/5 transition-all group">
                <Icon className="size-4 text-muted-foreground group-hover:text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
                <ArrowRight className="size-3 text-muted-foreground ml-auto group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent bookings */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-bold text-foreground">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-xs text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="size-3" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 bg-muted/30 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : recent!.length === 0 ? (
          <div className="text-center py-12">
            <Ticket className="size-7 text-muted-foreground mx-auto mb-2 opacity-50" />
            <p className="text-sm text-muted-foreground">No bookings yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {["Code", "Passengers", "Amount", "Status", "Payment", "Date"].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground px-5 py-3 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent!.map((b) => (
                  <tr key={b._id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">{b.bookingCode}</td>
                    <td className="px-5 py-3.5 text-sm text-foreground">{b.passengers.length}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-foreground">KES {b.totalAmount.toLocaleString()}</td>
                    <td className="px-5 py-3.5">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize", STATUS_STYLES[b.status as keyof typeof STATUS_STYLES])}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize",
                        b.paymentStatus === "paid"     ? "bg-emerald-400/10 text-emerald-400" :
                        b.paymentStatus === "refunded" ? "bg-blue-400/10 text-blue-400"       :
                        "bg-amber-400/10 text-amber-400")}>
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        {new Date(b.createdAt).toLocaleDateString("en-KE", { month: "short", day: "numeric" })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
