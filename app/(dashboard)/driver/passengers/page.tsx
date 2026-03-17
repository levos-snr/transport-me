"use client";
/**
 * app/(dashboard)/driver/passengers/page.tsx
 * Kitui Travellers — Passenger Manifest
 * Shows confirmed bookings for the driver's active schedule.
 * All data from Convex — no mock.
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Loader2, Users, Bus, Search, ChevronDown, Check, X, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function DriverPassengersPage() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile   = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const schedules = useQuery(api.schedules.getMySchedules, !isAuthenticated ? "skip" : {});
  const routes    = useQuery(api.routes.getActiveRoutes, !isAuthenticated ? "skip" : {});

  const updateStatus = useMutation(api.schedules.updateMyScheduleStatus);

  const [selectedScheduleId, setSelectedScheduleId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    if (profile && profile.accountType !== "driver") router.replace("/dashboard");
  }, [profile, router]);

  // Auto-select the first active/boarding schedule
  React.useEffect(() => {
    if (schedules && !selectedScheduleId) {
      const active = schedules.find(
        (s: any) => s.status === "boarding" || s.status === "scheduled",
      );
      if (active) setSelectedScheduleId(active._id);
    }
  }, [schedules, selectedScheduleId]);

  const selectedSchedule = (schedules ?? []).find((s: any) => s._id === selectedScheduleId);
  const bookings = useQuery(
    api.bookings.getBookingsBySchedule,
    selectedScheduleId ? { scheduleId: selectedScheduleId as Id<"schedules"> } : "skip",
  );

  const confirmedBookings = (bookings ?? []).filter((b: any) => b.status === "confirmed");
  const allPassengers     = confirmedBookings.flatMap((b: any) => b.passengers.map((p: any) => ({ ...p, bookingCode: b.bookingCode, bookingId: b._id })));
  const filtered          = allPassengers.filter((p: any) => {
    const s = search.toLowerCase();
    return !search || p.name.toLowerCase().includes(s) || p.seatNumber?.toLowerCase().includes(s) || (p.idNumber ?? "").includes(s);
  });

  const route = selectedSchedule
    ? (routes ?? []).find((r: any) => r._id === selectedSchedule.routeId)
    : null;

  const doUpdateStatus = async (status: string) => {
    if (!selectedScheduleId) return;
    try {
      await updateStatus({ scheduleId: selectedScheduleId as Id<"schedules">, status: status as any });
      toast.success(`Status updated to ${status}`);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
  };

  if (!profile || schedules === undefined) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;
  }

  const activeSchedules = (schedules ?? []).filter(
    (s: any) => ["scheduled", "boarding", "in_transit"].includes(s.status),
  );

  return (
    <div className="p-5 lg:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Passenger Manifest</h1>
        <p className="text-sm text-muted-foreground">Confirmed passengers for your schedules</p>
      </div>

      {activeSchedules.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border rounded-2xl gap-4">
          <Bus className="size-10 text-muted-foreground opacity-40" />
          <div className="text-center">
            <p className="font-semibold text-foreground">No Active Schedules</p>
            <p className="text-sm text-muted-foreground mt-1">You have no scheduled or boarding trips today.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Schedule selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Select Schedule</label>
            <div className="space-y-2">
              {activeSchedules.map((s: any) => {
                const r = (routes ?? []).find((ro: any) => ro._id === s.routeId);
                const booked = (bookings && selectedScheduleId === s._id) ? confirmedBookings.length : 0;
                return (
                  <button key={s._id} onClick={() => setSelectedScheduleId(s._id)}
                    className={cn("w-full flex items-center justify-between gap-3 p-4 rounded-2xl border-2 text-left transition-all",
                      selectedScheduleId === s._id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40")}>
                    <div className="flex items-center gap-3">
                      <div className={cn("w-2.5 h-2.5 rounded-full shrink-0",
                        s.status === "boarding" ? "bg-amber-400 animate-pulse"
                          : s.status === "in_transit" ? "bg-blue-400"
                          : "bg-emerald-400")} />
                      <div>
                        <p className="font-semibold text-sm text-foreground">
                          {r ? `${r.origin} → ${r.destination}` : "Route loading…"}
                        </p>
                        <p className="text-xs text-muted-foreground">{s.departureTime} → {s.arrivalTime} · <span className="capitalize">{s.status}</span></p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-primary">
                      {s.totalSeats - s.availableSeats}/{s.totalSeats}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedSchedule && (
            <>
              {/* Status controls */}
              <div className="flex flex-wrap gap-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground self-center mr-2">Update Status:</p>
                {[
                  { status: "boarding",   label: "Start Boarding", color: "bg-amber-400/10 text-amber-400 hover:bg-amber-400/20" },
                  { status: "in_transit", label: "Depart",         color: "bg-blue-400/10 text-blue-400 hover:bg-blue-400/20" },
                  { status: "arrived",    label: "Arrived",        color: "bg-emerald-400/10 text-emerald-400 hover:bg-emerald-400/20" },
                ].map(({ status, label, color }) => (
                  <button key={status} onClick={() => doUpdateStatus(status)}
                    disabled={selectedSchedule.status === status}
                    className={cn("px-3 py-1.5 rounded-xl text-xs font-medium transition-colors disabled:opacity-40", color)}>
                    {label}
                  </button>
                ))}
              </div>

              {/* Route summary */}
              {route && (
                <div className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card text-sm">
                  <MapPin className="size-4 text-primary shrink-0" />
                  <span className="font-medium text-foreground">{route.origin}</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-medium text-foreground">{route.destination}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{allPassengers.length} passengers</span>
                </div>
              )}

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <input value={search} onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search passengers by name, seat, or ID…"
                  className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>

              {/* Passenger list */}
              {bookings === undefined ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="size-5 text-primary animate-spin" /></div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-border rounded-2xl">
                  <Users className="size-7 text-muted-foreground mx-auto mb-2 opacity-40" />
                  <p className="text-sm text-muted-foreground">
                    {search ? "No passengers match your search" : "No confirmed passengers for this trip"}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-card overflow-hidden">
                  <div className="px-4 py-3 border-b border-border bg-muted/20">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      {filtered.length} passenger{filtered.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="divide-y divide-border/50">
                    {filtered.map((p: any, i: number) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/20 transition-colors">
                        <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-xs font-black text-primary shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-foreground">{p.name}</p>
                          {p.idNumber && (
                            <p className="text-xs text-muted-foreground font-mono">ID: {p.idNumber}</p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          {p.seatNumber && (
                            <span className="text-xs font-mono font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                              Seat {p.seatNumber}
                            </span>
                          )}
                          <p className="text-[10px] text-muted-foreground mt-0.5">{p.bookingCode}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
