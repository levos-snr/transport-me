"use client";

/**
 * app/(dashboard)/driver/dashboard/page.tsx
 * → URL: /driver/dashboard
 */

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Calendar, Users, Clock, ArrowRight,
  AlertCircle, DollarSign, TrendingUp, Bus,
  CheckCircle2, Loader2,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import React from "react";

export default function DriverDashboard() {
  const profile = useQuery(api.users.getMyProfile);
  const router  = useRouter();

  React.useEffect(() => {
    if (profile && profile.accountType !== "driver") {
      router.replace("/dashboard");
    }
  }, [profile, router]);

  if (profile === undefined) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  const isVerified = profile?.isVerifiedDriver;
  const firstName  = profile?.user?.name?.split(" ")[0] ?? "Driver";

  const WEEKLY_STATS = [
    { label: "Trips This Week",   value: "—",   icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Passengers",        value: "—",   icon: Users,        color: "text-blue-400",    bg: "bg-blue-400/10"    },
    { label: "Hours Driven",      value: "—",   icon: Clock,        color: "text-amber-400",   bg: "bg-amber-400/10"   },
    { label: "Earnings (KES)",    value: "—",   icon: DollarSign,   color: "text-primary",     bg: "bg-primary/10"     },
  ];

  return (
    <div className="p-5 lg:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
          Hello, {firstName} 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {new Date().toLocaleDateString("en-KE", {
            weekday: "long", year: "numeric", month: "long", day: "numeric",
          })}
        </p>
      </div>

      {/* Verification banner */}
      {!isVerified && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-amber-400/20 bg-amber-400/5">
          <AlertCircle className="size-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-400">Account Pending Verification</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Your driver account is under review. You won&apos;t receive route assignments until verified.
              Typically takes 24 hours.
            </p>
          </div>
        </div>
      )}

      {/* Vehicle summary */}
      {profile?.vehicleNumber && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold text-foreground mb-3 flex items-center gap-2 text-sm">
            <Bus className="size-4 text-primary" /> My Vehicle
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Registration</p>
              <p className="font-mono font-semibold text-foreground">{profile.vehicleNumber}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Type</p>
              <p className="font-medium capitalize text-foreground">{profile.vehicleType ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Capacity</p>
              <p className="font-medium text-foreground">
                {profile.vehicleCapacity ? `${profile.vehicleCapacity} seats` : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">License No.</p>
              <p className="font-mono font-medium text-foreground">{profile.licenseNumber ?? "—"}</p>
            </div>
          </div>
        </div>
      )}

      {/* Weekly stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {WEEKLY_STATS.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4">
            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-3", bg)}>
              <Icon className={cn("size-4", color)} />
            </div>
            <p className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
              {value}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* No schedule placeholder */}
      <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
        <Calendar className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
        <p className="font-semibold text-foreground mb-1">No schedule assigned yet</p>
        <p className="text-sm text-muted-foreground">
          {isVerified
            ? "Your schedule will appear here once an admin assigns you a route."
            : "Complete verification first — schedule assignments will show here once approved."}
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          { href: "/driver/schedule", icon: Calendar,   label: "Full Schedule", sub: "View all trips"    },
          { href: "/driver/earnings", icon: TrendingUp, label: "Earnings",      sub: "Weekly summary"    },
          { href: "/driver/profile",  icon: Bus,        label: "My Profile",    sub: profile?.vehicleNumber ?? "Update details" },
        ].map(({ href, icon: Icon, label, sub }) => (
          <Link key={href} href={href}
            className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/30 hover:bg-primary/5 transition-all group">
            <Icon className="size-5 text-muted-foreground group-hover:text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{label}</p>
              <p className="text-xs text-muted-foreground truncate">{sub}</p>
            </div>
            <ArrowRight className="size-4 text-muted-foreground ml-auto group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
          </Link>
        ))}
      </div>
    </div>
  );
}
