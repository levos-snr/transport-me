"use client";

/**
 * app/routes/page.tsx
 * → URL: /routes  (public)
 *
 * Real data from Convex — no mock.
 */

import React from "react";
import { Search, ArrowRight, Bus, Clock, Users, Star, Wifi, Wind, Power, SlidersHorizontal, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { Navbar } from "@/components/landing/navbar";
import { cn } from "@/lib/utils";
import { useActiveRoutes } from "@/hooks/use-routes";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

// ── Amenity display helpers ───────────────────────────────────

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  wifi:     <Wifi  className="size-3" />,
  ac:       <Wind  className="size-3" />,
  charging: <Power className="size-3" />,
};
const AMENITY_LABELS: Record<string, string> = {
  wifi: "WiFi", ac: "AC", charging: "Charging",
};

const VEHICLE_TYPES = ["All", "Bus", "Coach", "Minibus", "Matatu"];

// ── Inner component (uses useSearchParams → needs Suspense) ──

function RoutesContent() {
  const searchParams = useSearchParams();

  const [from, setFrom]       = React.useState(searchParams.get("from") ?? "");
  const [to, setTo]           = React.useState(searchParams.get("to")   ?? "");
  const [selectedType, setSelectedType] = React.useState("All");
  const [maxPrice, setMaxPrice]         = React.useState(5000);
  const [selectedAmenities, setSelectedAmenities] = React.useState<string[]>([]);
  const [sortBy, setSortBy] = React.useState<"price" | "rating" | "duration">("rating");
  const [showFilters, setShowFilters] = React.useState(false);

  // Debounce origin/dest for the Convex query
  const [debouncedFrom, setDebouncedFrom] = React.useState(from);
  const [debouncedTo,   setDebouncedTo]   = React.useState(to);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedFrom(from), 300);
    return () => clearTimeout(t);
  }, [from]);
  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedTo(to), 300);
    return () => clearTimeout(t);
  }, [to]);

  const { routes, isLoading } = useActiveRoutes({
    origin:      debouncedFrom || undefined,
    destination: debouncedTo   || undefined,
    vehicleType: selectedType !== "All" ? selectedType.toLowerCase() : undefined,
    maxPrice:    maxPrice < 5000 ? maxPrice : undefined,
  });

  const toggleAmenity = (a: string) =>
    setSelectedAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);

  // Client-side amenity filter + sort (Convex doesn't support it natively)
  const filtered = routes
    .filter((r) => {
      if (selectedAmenities.length > 0) {
        return selectedAmenities.every((a) => r.amenities.includes(a));
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price") return a.basePrice - b.basePrice;
      if (sortBy === "duration") return a.durationMinutes - b.durationMinutes;
      return 0; // default: server returns by insertion order; rating sort needs a reviews table
    });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-16">

        {/* Search hero */}
        <div className="bg-card border-b border-border py-8 px-6 lg:px-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-black text-foreground mb-6" style={{ fontFamily: "var(--font-syne)" }}>
              Find Your Route
            </h1>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="text"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="From — e.g. Nairobi"
                  className="w-full h-11 pl-9 pr-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
              </div>
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="text"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="To — e.g. Mombasa"
                  className="w-full h-11 pl-9 pr-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "flex items-center gap-2 px-4 h-11 rounded-xl border text-sm font-medium transition-colors",
                  showFilters
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border hover:bg-muted text-foreground",
                )}
              >
                <SlidersHorizontal className="size-4" />
                Filters
                {selectedAmenities.length > 0 && (
                  <span className="bg-primary-foreground text-primary rounded-full text-xs px-1.5 py-px font-bold">
                    {selectedAmenities.length}
                  </span>
                )}
              </button>
            </div>

            {/* Expanded filters */}
            {showFilters && (
              <div className="mt-4 p-4 rounded-2xl border border-border bg-muted/20 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                {/* Vehicle type */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-widest">Vehicle Type</p>
                  <div className="flex flex-wrap gap-2">
                    {VEHICLE_TYPES.map((type) => (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                          selectedType === type
                            ? "bg-primary text-primary-foreground"
                            : "border border-border hover:bg-muted text-foreground",
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <p className="font-semibold text-muted-foreground uppercase tracking-widest">Max Price</p>
                    <span className="font-bold text-primary">KES {maxPrice.toLocaleString()}</span>
                  </div>
                  <input
                    type="range" min={100} max={5000} step={50} value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>KES 100</span>
                    <span>KES 5,000</span>
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-widest">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {["wifi", "ac", "charging"].map((a) => (
                      <button
                        key={a}
                        onClick={() => toggleAmenity(a)}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                          selectedAmenities.includes(a)
                            ? "bg-primary text-primary-foreground"
                            : "border border-border hover:bg-muted text-foreground",
                        )}
                      >
                        {AMENITY_ICONS[a]}{AMENITY_LABELS[a]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="max-w-4xl mx-auto px-6 lg:px-12 py-8">
          {/* Sort + count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="size-3 animate-spin" />Loading routes…
                </span>
              ) : (
                <><span className="font-semibold text-foreground">{filtered.length}</span> routes found</>
              )}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Sort:</span>
              <div className="flex rounded-xl border border-input overflow-hidden">
                {(["rating", "price", "duration"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSortBy(s)}
                    className={cn(
                      "px-3 h-8 text-xs capitalize transition-colors",
                      sortBy === s ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground",
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Route cards */}
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-border bg-card p-5 animate-pulse">
                  <div className="flex justify-between mb-3">
                    <div className="space-y-2">
                      <div className="h-3 w-16 bg-muted rounded" />
                      <div className="h-5 w-40 bg-muted rounded" />
                    </div>
                    <div className="h-9 w-24 bg-muted rounded-xl" />
                  </div>
                  <div className="flex gap-4">
                    <div className="h-3 w-20 bg-muted rounded" />
                    <div className="h-3 w-20 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((route) => (
                <div
                  key={route._id}
                  className="rounded-2xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Route info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded-lg capitalize">
                          {route.vehicleType}
                        </span>
                        <span className="text-xs text-muted-foreground">{route.name}</span>
                      </div>

                      <div className="flex items-center gap-3 text-lg font-bold text-foreground mb-2">
                        <span>{route.origin}</span>
                        <ArrowRight className="size-5 text-primary shrink-0" />
                        <span>{route.destination}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="size-3" />
                          {Math.floor(route.durationMinutes / 60)}h {route.durationMinutes % 60 > 0 ? `${route.durationMinutes % 60}m` : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Bus className="size-3" />
                          {route.distanceKm} km
                        </span>
                        {route.stops.length > 0 && (
                          <span>{route.stops.length} stop{route.stops.length > 1 ? "s" : ""}</span>
                        )}
                        {route.amenities.map((a) => (
                          <span key={a} className="flex items-center gap-1 bg-muted px-1.5 py-0.5 rounded-lg">
                            {AMENITY_ICONS[a] ?? null}
                            {AMENITY_LABELS[a] ?? a}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Price + CTA */}
                    <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-2 shrink-0">
                      <div className="sm:text-right">
                        <p className="text-xs text-muted-foreground">from</p>
                        <p className="text-xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
                          KES {route.basePrice.toLocaleString()}
                        </p>
                      </div>
                      <Link
                        href={`/booking/${route._id}`}
                        className="px-5 py-2.5 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              ))}

              {filtered.length === 0 && !isLoading && (
                <div className="text-center py-16">
                  <Bus className="size-10 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="font-bold text-foreground mb-2">No routes found</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Try different search terms or clear the filters.
                  </p>
                  <button
                    onClick={() => { setFrom(""); setTo(""); setSelectedType("All"); setMaxPrice(5000); setSelectedAmenities([]); }}
                    className="flex items-center gap-2 mx-auto text-sm text-primary hover:underline"
                  >
                    <X className="size-3" />Clear all filters
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Page export — wraps the content in Suspense ───────────────

export default function RoutesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    }>
      <RoutesContent />
    </Suspense>
  );
}
