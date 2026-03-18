"use client";
/**
 * app/(dashboard)/driver/schedule/page.tsx
 * Kitui Travellers — Driver Schedule
 * Shows all driver's schedules with status control.
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Calendar, Clock, Bus, Users, Navigation, Loader2,
  MapPin, CheckCircle2, AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const STATUS_COLORS: Record<string, string> = {
  scheduled:  "bg-emerald-400/10 text-emerald-400",
  boarding:   "bg-amber-400/10 text-amber-400",
  in_transit: "bg-blue-400/10 text-blue-400",
  arrived:    "bg-muted text-muted-foreground",
  cancelled:  "bg-destructive/10 text-destructive",
};

const NEXT_STATUS: Record<string, { value: string; label: string }> = {
  scheduled:  { value: "boarding",   label: "Start Boarding" },
  boarding:   { value: "in_transit", label: "Depart"         },
  in_transit: { value: "arrived",    label: "Mark Arrived"   },
};

export default function DriverSchedulePage() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile   = useQuery(api.users.getMyProfile,     !isAuthenticated ? "skip" : {});
  const schedules = useQuery(api.schedules.getMySchedules, !isAuthenticated ? "skip" : {});
  const routes    = useQuery(api.routes.getActiveRoutes, !isAuthenticated ? "skip" : {});
  const updateStatus = useMutation(api.schedules.updateMyScheduleStatus);
  const [updating, setUpdating] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (profile && profile.accountType !== "driver") router.replace("/dashboard");
  }, [profile, router]);

  const doUpdate = async (scheduleId: string, status: string) => {
    setUpdating(scheduleId);
    try {
      await updateStatus({ scheduleId: scheduleId as Id<"schedules">, status: status as any });
      toast.success(`Status updated to ${status}`);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
    finally { setUpdating(null); }
  };

  if (!profile || schedules === undefined) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;
  }

  const today   = (schedules ?? []).filter((s) => ["scheduled","boarding","in_transit"].includes(s.status));
  const history = (schedules ?? []).filter((s) => ["arrived","cancelled"].includes(s.status)).slice(0, 10);

  return (
    <div className="p-5 lg:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>My Schedule</h1>
        <p className="text-sm text-muted-foreground">
          {schedules.length} total schedule{schedules.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Active schedules */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Active Trips</p>
        {today.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-border rounded-2xl">
            <Calendar className="size-7 text-muted-foreground mx-auto mb-2 opacity-40" />
            <p className="text-sm text-muted-foreground">No active trips today</p>
          </div>
        ) : (
          <div className="space-y-3">
            {today.map((s) => {
              const route = (routes ?? []).find((r: any) => r._id === s.routeId);
              const nextSt = NEXT_STATUS[s.status];
              const isUpdating = updating === s._id;
              return (
                <div key={s._id} className="rounded-2xl border border-primary/20 bg-primary/5 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2.5 h-2.5 rounded-full shrink-0",
                        s.status === "boarding" ? "bg-amber-400 animate-pulse" :
                        s.status === "in_transit" ? "bg-blue-400 animate-pulse" : "bg-emerald-400")} />
                      <span className="font-bold text-foreground">
                        {route ? `${route.origin} → ${route.destination}` : "Loading route…"}
                      </span>
                    </div>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium capitalize", STATUS_COLORS[s.status])}>
                      {s.status.replace("_", " ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="size-3.5" />{s.departureTime} → {s.arrivalTime}</span>
                    <span className="flex items-center gap-1"><Users className="size-3.5" />{s.totalSeats - s.availableSeats}/{s.totalSeats}</span>
                  </div>
                  {nextSt && (
                    <button onClick={() => doUpdate(s._id, nextSt.value)} disabled={isUpdating}
                      className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-50">
                      {isUpdating ? <Loader2 className="size-4 animate-spin" /> : <Navigation className="size-4" />}
                      {nextSt.label}
                    </button>
                  )}
                  {s.status === "arrived" && (
                    <div className="flex items-center gap-2 text-xs text-emerald-400">
                      <CheckCircle2 className="size-3.5" /> Trip completed — passenger ratings unlocked
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Recent History</p>
          <div className="space-y-2">
            {history.map((s) => {
              const route = (routes ?? []).find((r: any) => r._id === s.routeId);
              return (
                <div key={s._id} className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card opacity-70">
                  <Bus className="size-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">
                      {route ? `${route.origin} → ${route.destination}` : "Unknown route"}
                    </p>
                    <p className="text-xs text-muted-foreground">{s.departureTime}</p>
                  </div>
                  <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium capitalize shrink-0", STATUS_COLORS[s.status])}>
                    {s.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
