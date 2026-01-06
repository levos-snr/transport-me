"use client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { RouteCard } from "@/components/routes/RouteCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState, useMemo, useEffect, Suspense } from "react";
import { Search, Filter, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { usePostHogPageView, trackEvent } from "@/lib/posthog";

type SortOption = "price-asc" | "price-desc" | "duration-asc" | "name-asc";

function RoutePageContentInner() {
  const searchParams = useSearchParams();
  const routes = useQuery(api.routes.getActive);
  const [searchOrigin, setSearchOrigin] = useState(searchParams?.get("origin") || "");
  const [searchDestination, setSearchDestination] = useState(searchParams?.get("destination") || "");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);
  const [sortBy, setSortBy] = useState<SortOption>("name-asc");
  const [showFilters, setShowFilters] = useState(false);

  // Track page view
  usePostHogPageView();

  // Update filters from URL params
  useEffect(() => {
    if (searchParams) {
      const origin = searchParams.get("origin");
      const destination = searchParams.get("destination");
      if (origin) setSearchOrigin(origin);
      if (destination) setSearchDestination(destination);
    }
  }, [searchParams]);

  const filteredAndSortedRoutes = useMemo(() => {
    if (!routes) return [];

    let filtered = routes.filter((route) => {
      const matchesOrigin = !searchOrigin || 
        route.origin.toLowerCase().includes(searchOrigin.toLowerCase());
      const matchesDestination = !searchDestination || 
        route.destination.toLowerCase().includes(searchDestination.toLowerCase());
      const matchesVehicleType = vehicleTypeFilter === "all" || 
        route.vehicleType === vehicleTypeFilter;
      const matchesPrice = route.fare >= priceRange[0] && route.fare <= priceRange[1];
      
      return matchesOrigin && matchesDestination && matchesVehicleType && matchesPrice;
    });

    // Sort routes
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.fare - b.fare;
        case "price-desc":
          return b.fare - a.fare;
        case "duration-asc":
          return a.duration - b.duration;
        case "name-asc":
        default:
          return a.origin.localeCompare(b.origin);
      }
    });

    return filtered;
  }, [routes, searchOrigin, searchDestination, vehicleTypeFilter, priceRange, sortBy]);

  // Get unique vehicle types and price range
  const vehicleTypes = useMemo(() => {
    if (!routes) return [];
    const types = new Set(routes.map(r => r.vehicleType).filter(Boolean));
    return Array.from(types);
  }, [routes]);

  const maxPrice = useMemo(() => {
    if (!routes || routes.length === 0) return 10000;
    return Math.max(...routes.map(r => r.fare));
  }, [routes]);

  if (routes === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading routes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-foreground">Kitui Travellers</span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              <Link href="/">
                <Button variant="ghost" className="hidden sm:inline-flex">Home</Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="outline">Sign In</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">Available Routes</h1>
          <p className="text-muted-foreground mb-6">
            Select your origin and destination to find available routes
          </p>
          
          {/* Search Filters */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Search & Filter</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  {showFilters ? "Hide" : "Show"} Filters
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Basic Search */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search by origin..."
                      value={searchOrigin}
                      onChange={(e) => setSearchOrigin(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      placeholder="Search by destination..."
                      value={searchDestination}
                      onChange={(e) => setSearchDestination(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div className="w-full sm:w-48">
                    <Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                    >
                      <option value="name-asc">Sort by Name</option>
                      <option value="price-asc">Price: Low to High</option>
                      <option value="price-desc">Price: High to Low</option>
                      <option value="duration-asc">Duration: Shortest</option>
                    </Select>
                  </div>
                </div>

                {/* Advanced Filters */}
                {showFilters && (
                  <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <label className="block text-sm font-medium mb-2">Vehicle Type</label>
                      <Select
                        value={vehicleTypeFilter}
                        onChange={(e) => setVehicleTypeFilter(e.target.value)}
                      >
                        <option value="all">All Types</option>
                        {vehicleTypes.map((type) => (
                          <option key={type} value={type}>
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Price Range: KES {priceRange[0].toLocaleString()} - KES {priceRange[1].toLocaleString()}
                      </label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          min="0"
                          max={maxPrice}
                          value={priceRange[0]}
                          onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          min="0"
                          max={maxPrice}
                          value={priceRange[1]}
                          onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || maxPrice])}
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-muted-foreground">
          Showing {filteredAndSortedRoutes.length} of {routes?.length || 0} routes
        </div>

        {/* Route Grid */}
        {filteredAndSortedRoutes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedRoutes.map((route) => (
              <RouteCard 
                key={route._id} 
                route={route}
                onRouteClick={() => {
                  trackEvent("route_card_clicked", {
                    route_id: route._id,
                    origin: route.origin,
                    destination: route.destination,
                    fare: route.fare,
                  });
                }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">
              {!routes || routes.length === 0
                ? "No routes available at the moment."
                : "No routes match your search criteria."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function RoutePageContent() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading routes...</p>
        </div>
      </div>
    }>
      <RoutePageContentInner />
    </Suspense>
  );
}

export default function RoutePage() {
  return (
    <ConvexProvider client={convex}>
      <RoutePageContent />
    </ConvexProvider>
  );
}
