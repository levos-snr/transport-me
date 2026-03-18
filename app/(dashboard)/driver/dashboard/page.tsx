"use client";
/**
 * app/(dashboard)/driver/dashboard/page.tsx
 * Kitui Travellers — Driver Dashboard
 * Real Convex data. Active trip, earnings, vehicle status.
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";
import {
  Bus, Users, TrendingUp, MapPin, Clock, CheckCircle2,
  AlertCircle, Loader2, ArrowRight, Navigation,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

function fmt(n: number) { return `KES ${n.toLocaleString("en-KE")}`; }

export default function DriverDashboard() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile   = useQuery(api.users.getMyProfile,              !isAuthenticated ? "skip" : {});
  const schedules = useQuery(api.schedules.getMySchedules,        !isAuthenticated ? "skip" : {});
  const vehicle   = useQuery(api.vehicles.getMyVehicle,           !isAuthenticated ? "skip" : {});
  const summary   = useQuery(api.driverEarnings.getMyEarningsSummary, !isAuthenticated ? "skip" : {});

  const updateStatus = useMutation(api.schedules.updateMyScheduleStatus);
  const [updating, setUpdating] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (profile && profile.accountType !== "driver") router.replace("/dashboard");
  }, [profile, router]);

  if (!profile || schedules === undefined) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;
  }

  const activeSchedule = (schedules ?? []).find(
    (s) => ["scheduled", "boarding", "in_transit"].includes(s.status),
  );

  const doUpdateStatus = async (scheduleId: string, status: string) => {
    setUpdating(scheduleId);
    try {
      await updateStatus({ scheduleId: scheduleId as Id<"schedules">, status: status as any });
      toast.success(`Status → ${status}`);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
    finally { setUpdating(null); }
  };

  const STATUS_NEXT: Record<string, { status: string; label: string; color: string }> = {
    scheduled:  { status: "boarding",   label: "Start Boarding", color: "bg-amber-400/10 text-amber-400 hover:bg-amber-400/20" },
    boarding:   { status: "in_transit", label: "Depart Now",     color: "bg-blue-400/10 text-blue-400 hover:bg-blue-400/20"   },
    in_transit: { status: "arrived",    label: "Mark Arrived",   color: "bg-emerald-400/10 text-emerald-400 hover:bg-emerald-400/20" },
  };

  return (
    <div className="p-5 lg:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
          Driver Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          {profile.isVerifiedDriver
            ? <span className="text-emerald-400 font-medium">✓ Verified Driver</span>
            : <span className="text-amber-400">Verification pending</span>}
          {vehicle && <span className="text-muted-foreground"> · {vehicle.registrationNumber}</span>}
        </p>
      </div>

      {/* Verification warning */}
      {!profile.isVerifiedDriver && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-amber-400/20 bg-amber-400/5">
          <AlertCircle className="size-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-400">Account Pending Verification</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Admin will verify your account once your license details are reviewed. You cannot be assigned to routes until verified.
            </p>
          </div>
        </div>
      )}

      {/* Earnings summary */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "This Month",  value: fmt(summary.thisMonth),     color: "text-primary" },
            { label: "Pending",     value: fmt(summary.pending),       color: "text-amber-400" },
            { label: "Total Trips", value: String(summary.tripCount),  color: "text-foreground" },
            { label: "Total Earned", value: fmt(summary.totalNet),     color: "text-emerald-400" },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-4 text-center">
              <p className={cn("text-xl font-black", color)} style={{ fontFamily: "var(--font-syne)" }}>{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Active trip */}
      {activeSchedule ? (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className={cn("w-2.5 h-2.5 rounded-full shrink-0",
              activeSchedule.status === "boarding"   ? "bg-amber-400 animate-pulse" :
              activeSchedule.status === "in_transit" ? "bg-blue-400 animate-pulse"  : "bg-emerald-400")} />
            <p className="font-bold text-foreground capitalize">Current Trip: {activeSchedule.status.replace("_", " ")}</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted-foreground">{activeSchedule.departureTime}</span>
            <ArrowRight className="size-4 text-muted-foreground" />
            <span className="text-muted-foreground">{activeSchedule.arrivalTime}</span>
            <span className="ml-auto text-xs font-medium text-foreground">
              {activeSchedule.totalSeats - activeSchedule.availableSeats}/{activeSchedule.totalSeats} passengers
            </span>
          </div>
          {/* Status advancement button */}
          {STATUS_NEXT[activeSchedule.status] && (
            <button
              onClick={() => doUpdateStatus(activeSchedule._id, STATUS_NEXT[activeSchedule.status].status)}
              disabled={updating === activeSchedule._id}
              className={cn("w-full h-10 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50",
                STATUS_NEXT[activeSchedule.status].color)}>
              {updating === activeSchedule._id ? <Loader2 className="size-4 animate-spin" /> : <Navigation className="size-4" />}
              {STATUS_NEXT[activeSchedule.status].label}
            </button>
          )}
          <Link href="/driver/passengers"
            className="flex items-center justify-center gap-2 text-xs text-primary hover:underline">
            View Passenger Manifest <ArrowRight className="size-3" />
          </Link>
        </div>
      ) : (
        <div className="text-center py-10 border border-dashed border-border rounded-2xl">
          <Bus className="size-7 text-muted-foreground mx-auto mb-2 opacity-40" />
          <p className="text-sm text-muted-foreground">No active trip scheduled</p>
        </div>
      )}

      {/* Quick links */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { href: "/driver/schedule",   icon: Clock,        label: "My Schedule"   },
          { href: "/driver/passengers", icon: Users,        label: "Passengers"    },
          { href: "/driver/earnings",   icon: TrendingUp,   label: "Earnings"      },
          { href: "/driver/vehicle",    icon: Bus,          label: "My Vehicle"    },
        ].map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href}
            className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/30 hover:bg-primary/5 transition-all">
            <Icon className="size-5 text-primary shrink-0" />
            <span className="text-sm font-medium text-foreground">{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
