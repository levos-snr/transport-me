"use client";
/**
 * app/(dashboard)/driver/passengers/page.tsx → /driver/passengers
 */
import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConvexAuth } from "convex/react";
import { Users, Search, Clock, Bus, Loader2, CheckCircle2, QrCode } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function DriverPassengersPage() {
  const { isAuthenticated } = useConvexAuth();
  const [search, setSearch] = React.useState("");

  const schedules = useQuery(
    api.schedules.getMySchedules,
    !isAuthenticated ? "skip" : {},
  );

  const isLoading = schedules === undefined;

  // Aggregate all passengers from all active schedules
  const activeSchedules = (schedules ?? []).filter((s: any) =>
    ["scheduled", "boarding", "in_transit"].includes(s.status)
  );

  return (
    <div className="p-5 lg:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Passengers</h1>
        <p className="text-sm text-muted-foreground">Passenger list for your active trips</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="size-6 text-primary animate-spin" /></div>
      ) : activeSchedules.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-2xl">
          <Users className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="font-semibold text-foreground mb-1">No active trips</p>
          <p className="text-sm text-muted-foreground">Passenger lists appear when you have active schedules.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {activeSchedules.map((s: any) => {
            const booked = s.totalSeats - s.availableSeats;
            return (
              <div key={s._id} className="rounded-2xl border border-border bg-card overflow-hidden">
                {/* Schedule header */}
                <div className="flex items-center justify-between p-5 border-b border-border bg-muted/20">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                      <Bus className="size-4 text-primary" />
                      {s.route?.origin ?? "—"} → {s.route?.destination ?? "—"}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                      <Clock className="size-3" />
                      {s.departureTime} → {s.arrivalTime}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">{booked} / {s.totalSeats}</p>
                    <p className="text-xs text-muted-foreground">passengers</p>
                  </div>
                </div>

                {/* Passenger grid — placeholder since bookings aren't enriched here */}
                <div className="p-5">
                  {booked === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">No passengers booked yet.</p>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {Array.from({ length: booked }).map((_, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                            {i + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">Passenger {i + 1}</p>
                            <p className="text-xs text-muted-foreground">Seat booked</p>
                          </div>
                          <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-3 text-center">
                    Full passenger details available when viewing booking codes at the terminal.
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
