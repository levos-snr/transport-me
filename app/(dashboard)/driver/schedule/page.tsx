"use client";

/**
 * SAVE TO: app/(dashboard)/driver/schedule/page.tsx
 * URL: /driver/schedule
 */

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Calendar, Clock, Bus, Users, AlertCircle,
  CheckCircle2, Loader2, MapPin, ChevronDown,
} from "lucide-react";

type Status = "scheduled" | "boarding" | "in_transit" | "arrived" | "cancelled";

const STATUS_CONFIG: Record<Status, { label: string; className: string; next?: Status; nextLabel?: string }> = {
  scheduled:  { label: "Scheduled",  className: "bg-primary/10 text-primary",          next: "boarding",   nextLabel: "Start Boarding" },
  boarding:   { label: "Boarding",   className: "bg-amber-400/10 text-amber-400",       next: "in_transit", nextLabel: "Depart Now"     },
  in_transit: { label: "In Transit", className: "bg-blue-400/10 text-blue-400",         next: "arrived",    nextLabel: "Mark Arrived"   },
  arrived:    { label: "Arrived",    className: "bg-emerald-400/10 text-emerald-400",   next: undefined,    nextLabel: undefined        },
  cancelled:  { label: "Cancelled",  className: "bg-destructive/10 text-destructive",   next: undefined,    nextLabel: undefined        },
};

export default function DriverSchedulePage() {
  const { data: session, isPending } = useSession();

  const schedules = useQuery(
    api.schedules.getMySchedules,
    isPending || !session?.user ? "skip" : {},
  );

  const updateStatus = useMutation(api.schedules.updateMyScheduleStatus);
  const [updating, setUpdating] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<string>("upcoming");

  const now = new Date();
  const todayStr = now.toTimeString().slice(0, 5);

  const filtered = (schedules ?? []).filter((s: any) => {
    if (filter === "upcoming") return ["scheduled", "boarding"].includes(s.status);
    if (filter === "active")   return ["boarding", "in_transit"].includes(s.status);
    if (filter === "done")     return ["arrived", "cancelled"].includes(s.status);
    return true;
  });

  const handleAdvance = async (scheduleId: Id<"schedules">, nextStatus: Status) => {
    setUpdating(scheduleId);
    try {
      await updateStatus({ scheduleId, status: nextStatus });
      toast.success(`Status updated to ${nextStatus.replace("_", " ")}`);
    } catch (err) {
      toast.error("Update failed", {
        description: err instanceof Error ? err.message : "Try again",
      });
    } finally {
      setUpdating(null);
    }
  };

  const isLoading = schedules === undefined;

  // Summary counts
  const todaySchedules  = (schedules ?? []).filter((s: any) =>
    ["scheduled", "boarding", "in_transit"].includes(s.status));
  const completedToday  = (schedules ?? []).filter((s: any) => s.status === "arrived").length;
  const totalPassengers = (schedules ?? [])
    .filter((s: any) => s.status !== "cancelled")
    .reduce((acc: number, s: any) => acc + (s.totalSeats - s.availableSeats), 0);

  return (
    <div className="p-5 lg:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
          My Schedule
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {now.toLocaleDateString("en-KE", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
        </p>
      </div>

      {/* Quick stats */}
      {!isLoading && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Active",     value: todaySchedules.length,  bg: "bg-primary/10",     color: "text-primary"     },
            { label: "Completed",  value: completedToday,          bg: "bg-emerald-400/10", color: "text-emerald-400" },
            { label: "Passengers", value: totalPassengers,         bg: "bg-blue-400/10",    color: "text-blue-400"    },
          ].map(({ label, value, bg, color }) => (
            <div key={label} className="rounded-2xl border border-border bg-card p-4 text-center">
              <p className={cn("text-2xl font-black", color)} style={{ fontFamily: "var(--font-syne)" }}>
                {value}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex rounded-xl border border-input overflow-hidden w-fit">
        {[
          { value: "upcoming", label: "Upcoming" },
          { value: "active",   label: "Active"   },
          { value: "done",     label: "Done"     },
          { value: "all",      label: "All"      },
        ].map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={cn(
              "px-4 h-9 text-xs font-medium transition-colors",
              filter === value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Schedule cards */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-14 border border-dashed border-border rounded-2xl">
          <Calendar className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="font-semibold text-foreground mb-1">No schedules here</p>
          <p className="text-sm text-muted-foreground">
            {filter === "upcoming"
              ? "You have no upcoming trips assigned. Check back later."
              : "Nothing in this category."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((s: any) => {
            const cfg      = STATUS_CONFIG[s.status as Status];
            const booked   = s.totalSeats - s.availableSeats;
            const isActive = updating === s._id;

            return (
              <div key={s._id}
                className={cn(
                  "rounded-2xl border bg-card p-5 transition-all",
                  ["boarding", "in_transit"].includes(s.status)
                    ? "border-primary/30 shadow-sm shadow-primary/10"
                    : "border-border",
                )}
              >
                {/* Top */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-foreground mb-1">
                      <Bus className="size-4 text-primary shrink-0" />
                      {s.route?.origin ?? "—"}
                      <span className="text-muted-foreground font-normal">→</span>
                      {s.route?.destination ?? "—"}
                    </div>
                    <p className="text-xs text-muted-foreground capitalize">
                      {s.route?.vehicleType ?? ""} · {s.route?.distanceKm ?? "?"}km
                    </p>
                  </div>
                  <span className={cn("shrink-0 text-xs px-2.5 py-1 rounded-full font-semibold", cfg.className)}>
                    {cfg.label}
                  </span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Departure</p>
                    <p className="text-sm font-bold text-foreground flex items-center gap-1">
                      <Clock className="size-3.5 text-primary" />
                      {s.departureTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Arrival</p>
                    <p className="text-sm font-bold text-foreground">{s.arrivalTime}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Passengers</p>
                    <p className="text-sm font-bold text-foreground flex items-center gap-1">
                      <Users className="size-3.5 text-primary" />
                      {booked} / {s.totalSeats}
                    </p>
                  </div>
                </div>

                {/* Stops */}
                {s.route?.stops?.length > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-4">
                    <MapPin className="size-3 shrink-0" />
                    {s.route.stops.join(" → ")}
                  </div>
                )}

                {/* Advance status button */}
                {cfg.next && s.status !== "cancelled" && (
                  <button
                    onClick={() => handleAdvance(s._id, cfg.next!)}
                    disabled={isActive}
                    className={cn(
                      "w-full h-10 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all",
                      "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.99]",
                      "disabled:opacity-70 disabled:cursor-not-allowed",
                    )}
                  >
                    {isActive
                      ? <Loader2 className="size-4 animate-spin" />
                      : <CheckCircle2 className="size-4" />}
                    {cfg.nextLabel}
                  </button>
                )}

                {s.status === "arrived" && (
                  <div className="flex items-center justify-center gap-2 h-10 text-emerald-400 text-sm font-semibold">
                    <CheckCircle2 className="size-4" />
                    Trip completed
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
