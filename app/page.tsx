"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Bus, Clock, MapPin, Shield, Search, Calendar, Users } from "lucide-react";
import { useState, useMemo, Suspense } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "convex/react";
import { ConvexProvider } from "convex/react";
import { convex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";
import { format } from "date-fns";
import { usePostHogPageView, trackEvent } from "@/lib/posthog";

function HomeContent() {
  const router = useRouter();
  const routes = useQuery(api.routes.getActive);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [passengers, setPassengers] = useState(1);

  // Track page view
  usePostHogPageView();

  // Get unique origins and destinations
  const origins = useMemo(() => {
    if (!routes) return [];
    return Array.from(new Set(routes.map(r => r.origin))).sort();
  }, [routes]);

  const destinations = useMemo(() => {
    if (!routes) return [];
    return Array.from(new Set(routes.map(r => r.destination))).sort();
  }, [routes]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (origin) params.set("origin", origin);
    if (destination) params.set("destination", destination);
    if (travelDate) params.set("date", travelDate);
    if (passengers > 1) params.set("passengers", passengers.toString());

    // PostHog: Track route search
    trackEvent("route_searched", {
      origin,
      destination,
      travel_date: travelDate,
      passengers,
    });

    router.push(`/routes?${params.toString()}`);
  };

  // Get featured routes (first 3 active routes)
  const featuredRoutes = useMemo(() => {
    if (!routes) return [];
    return routes.slice(0, 3);
  }, [routes]);
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bus className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold text-foreground">Kitui Travellers</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <Link href="/routes">
                <Button variant="ghost" className="hidden sm:inline-flex">View Route</Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="outline" size="sm">Sign In</Button>
              </Link>
              <Link href="/sign-up">
                <Button size="sm">Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Search */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
            Book Your Journey with Ease
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Experience convenient online booking for all your travel needs across Kenya.
            Book your matatu tickets in minutes from anywhere, anytime.
          </p>
          
          {/* Search Form */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">From</label>
                  <Select
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                  >
                    <option value="">Select origin</option>
                    {origins.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">To</label>
                  <Select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  >
                    <option value="">Select destination</option>
                    {destinations.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Travel Date</label>
                  <Input
                    type="date"
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    min={format(new Date(), "yyyy-MM-dd")}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Passengers</label>
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={passengers}
                    onChange={(e) => setPassengers(parseInt(e.target.value) || 1)}
                  />
                </div>
              </div>
              <Button 
                size="lg" 
                className="w-full mt-4"
                onClick={handleSearch}
                disabled={!origin || !destination}
              >
                <Search className="h-4 w-4 mr-2" />
                Search Routes
              </Button>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/routes">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">View All Routes</Button>
            </Link>
            <Link href="/search">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">Search Booking</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Routes */}
      {featuredRoutes.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="text-3xl font-bold text-center mb-8">Featured Routes</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {featuredRoutes.map((route) => (
              <Card key={route._id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle>{route.origin} → {route.destination}</CardTitle>
                  <CardDescription>
                    {route.distance} km • {route.duration} minutes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-primary">
                      KES {route.fare.toLocaleString()}
                    </span>
                  </div>
                  <Link href={`/routes/${route._id}`}>
                    <Button className="w-full">View Details</Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Features */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Clock className="h-8 w-8 text-primary mb-2" />
              <CardTitle>24/7 Booking</CardTitle>
              <CardDescription>
                Book your tickets anytime, anywhere. No need to visit booking offices.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <MapPin className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Real-time Availability</CardTitle>
              <CardDescription>
                See live seat availability and get instant booking confirmations.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Shield className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Secure Payments</CardTitle>
              <CardDescription>
                Multiple payment options including M-Pesa, cards, and mobile wallets.
              </CardDescription>
            </CardHeader>
          </Card>
          
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Bus className="h-8 w-8 text-primary mb-2" />
              <CardTitle>Easy Booking</CardTitle>
              <CardDescription>
                Simple, user-friendly interface for quick and hassle-free bookings.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-12 sm:py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">Ready to Travel?</h2>
          <p className="text-base sm:text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Start booking your next journey today. Get your unique booking code instantly.
          </p>
          <Link href="/routes">
            <Button size="lg" variant="outline" className="bg-background text-foreground hover:bg-accent hover:text-accent-foreground">
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <p>&copy; 2024 Kitui Travellers. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function HomeContentWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}

export default function Home() {
  return (
    <ConvexProvider client={convex}>
      <HomeContentWrapper />
    </ConvexProvider>
  );
}
