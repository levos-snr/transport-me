"use client";
/**
 * app/routes/RoutesClient.tsx — REPLACE EXISTING
 *
 * FIX 1: When authenticated, "Book Now" links go to /user/booking/[routeId]
 * so the booking flow stays inside the dashboard shell, not the public layout.
 * When not authenticated, links go to /auth/login with redirect back.
 */
import React from "react";
import { useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import Link from "next/link";
import {
  Bus, Clock, MapPin, Star, ArrowRight, Search,
  Loader2, ChevronDown, ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

function fmt(n: number) { return `KES ${n.toLocaleString("en-KE")}`; }
function fmtDuration(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m > 0 ? `${m}m` : ""}`.trim() : `${m}m`;
}

function RouteCard({ route, isAuthenticated }: { route: any; isAuthenticated: boolean }) {
  const [expanded, setExpanded] = React.useState(false);
  const reviews   = useQuery(api.reviews.getRouteReviews, { routeId: route._id, limit: 3 });
  const schedules = useQuery(
    api.schedules.getSchedulesByRoute,
    expanded ? { routeId: route._id } : "skip",
  );

  const avgRating = reviews && reviews.length > 0
    ? Math.round((reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length) * 10) / 10
    : null;

  const availableSchedules = (schedules ?? []).filter((s: any) =>
    ["scheduled", "boarding"].includes(s.status),
  );

  // FIX 1: booking href — inside dashboard if logged in, login redirect if not
  const bookingHref = (scheduleId?: string) => {
    if (!isAuthenticated) {
      return `/auth/login?redirect=/user/booking/${route._id}${scheduleId ? `?schedule=${scheduleId}` : ""}`;
    }
    return scheduleId
      ? `/user/booking/${route._id}?schedule=${scheduleId}`
      : `/user/booking/${route._id}`;
  };

  return (
    <div className="rounded-2xl border border-border bg-card hover:border-primary/30 transition-all duration-200 overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs capitalize bg-muted px-2 py-0.5 rounded-lg text-muted-foreground">
                {route.vehicleType}
              </span>
              {avgRating && (
                <span className="flex items-center gap-1 text-xs text-amber-400">
                  <Star className="size-3 fill-amber-400" /> {avgRating}
                  <span className="text-muted-foreground">({reviews!.length})</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-black text-lg text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                {route.origin}
              </span>
              <ArrowRight className="size-4 text-muted-foreground shrink-0" />
              <span className="font-black text-lg text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                {route.destination}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1"><Clock className="size-3" />{fmtDuration(route.durationMinutes)}</span>
              <span className="flex items-center gap-1"><MapPin className="size-3" />{route.distanceKm}km</span>
              {route.stops.length > 0 && (
                <span>{route.stops.length} stop{route.stops.length !== 1 ? "s" : ""}</span>
              )}
              {route.amenities.length > 0 && (
                <span>{route.amenities.slice(0, 2).join(", ")}{route.amenities.length > 2 ? `+${route.amenities.length - 2}` : ""}</span>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="text-2xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
              {fmt(route.basePrice)}
            </p>
            <p className="text-xs text-muted-foreground">per seat</p>
          </div>
        </div>

        {route.stops.length > 0 && (
          <div className="mt-3 flex items-center gap-1 flex-wrap">
            {route.stops.map((stop: string, i: number) => (
              <React.Fragment key={stop}>
                {i > 0 && <span className="text-muted-foreground/30 text-xs">→</span>}
                <span className="text-xs bg-muted/50 px-2 py-0.5 rounded-lg text-muted-foreground">{stop}</span>
              </React.Fragment>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 mt-4">
          <Link href={bookingHref()}
            className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20">
            Book Now <ArrowRight className="size-4" />
          </Link>
          <button onClick={() => setExpanded((e) => !e)}
            className="h-10 px-3 rounded-xl border border-border text-sm text-muted-foreground hover:bg-muted transition-colors flex items-center gap-1">
            Schedules {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border">
          <div className="p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Departures</p>
            {schedules === undefined ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3 animate-spin" /> Loading…
              </div>
            ) : availableSchedules.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">No departures available at this time</p>
            ) : (
              <div className="space-y-2">
                {availableSchedules.map((s: any) => (
                  <div key={s._id} className="flex items-center justify-between p-3 rounded-xl border border-border bg-muted/20">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2 h-2 rounded-full shrink-0",
                        s.status === "boarding" ? "bg-amber-400 animate-pulse" : "bg-emerald-400")} />
                      <span className="text-sm font-medium text-foreground">
                        {s.departureTime} <span className="text-muted-foreground font-normal">→</span> {s.arrivalTime}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("text-xs font-medium", s.availableSeats > 0 ? "text-emerald-400" : "text-destructive")}>
                        {s.availableSeats} left
                      </span>
                      <Link href={bookingHref(s._id)} className="text-xs text-primary hover:underline font-medium">
                        Book
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {reviews && reviews.length > 0 && (
            <div className="p-4 border-t border-border">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Passenger Reviews</p>
              <div className="space-y-3">
                {(reviews as any[]).map((r) => (
                  <div key={r._id} className="space-y-1">
                    <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map((n) => (
                        <Star key={n} className={cn("size-3",
                          n <= r.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30")} />
                      ))}
                    </div>
                    {r.comment && <p className="text-xs text-muted-foreground leading-relaxed">"{r.comment}"</p>}
                    {r.driverResponse && (
                      <p className="text-xs text-primary pl-2 border-l border-primary/30">
                        <span className="font-semibold">KT: </span>{r.driverResponse}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function RoutesClient() {
  const { isAuthenticated } = useConvexAuth();
  const [search,      setSearch]      = React.useState("");
  const [vehicleType, setVehicleType] = React.useState("all");
  const [maxPrice,    setMaxPrice]    = React.useState("");

  const routes = useQuery(api.routes.getActiveRoutes, {
    vehicleType: vehicleType !== "all" ? vehicleType : undefined,
    maxPrice:    maxPrice ? Number(maxPrice) : undefined,
  });

  const filtered = (routes ?? []).filter((r) => {
    const s = search.toLowerCase();
    return !search ||
      r.origin.toLowerCase().includes(s) ||
      r.destination.toLowerCase().includes(s) ||
      r.name.toLowerCase().includes(s);
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
          Our Routes
        </h1>
        <p className="text-muted-foreground">Book your seat online — fast, simple, M-Pesa payment</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Kitui, Nairobi, Mombasa…"
            className="w-full h-11 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}
          className="h-11 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
          <option value="all">All types</option>
          {["bus","minibus","matatu","coach"].map((t) => (
            <option key={t} value={t} className="capitalize">{t}</option>
          ))}
        </select>
        <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max price (KES)"
          className="h-11 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 w-40" />
      </div>

      {routes === undefined ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-2xl">
          <Bus className="size-8 text-muted-foreground mx-auto mb-2 opacity-40" />
          <p className="text-muted-foreground">
            {search ? `No routes found for "${search}"` : "No routes available"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">{filtered.length} route{filtered.length !== 1 ? "s" : ""}</p>
          {filtered.map((r) => (
            <RouteCard key={r._id} route={r} isAuthenticated={isAuthenticated} />
          ))}
        </div>
      )}
    </div>
  );
}
