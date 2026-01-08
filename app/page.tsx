"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormInputField, FormSelectField, FormSubmitButton } from "@/components/forms/NextForm";
import { Bus, Clock, MapPin, Shield, Search, Calendar, Users } from "lucide-react";
import { useMemo, Suspense } from "react";
import { useQuery } from "convex/react";
import { ConvexProvider } from "convex/react";
import { convex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";
import { format } from "date-fns";
import { usePostHogPageView, trackEvent } from "@/lib/posthog";
import { searchRoutesAction } from "@/app/actions/search";

function HomeContent() {
  const routes = useQuery(api.routes.getActive);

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

  // Get featured routes (first 3 active routes)
  const featuredRoutes = useMemo(() => {
    if (!routes) return [];
    return routes.slice(0, 3);
  }, [routes]);
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Search */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 xl:py-24">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-foreground mb-4 sm:mb-6 break-words">
            Book Your Journey with Ease
          </h1>
          <p className="text-base sm:text-lg lg:text-xl xl:text-2xl text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto px-2">
            Experience convenient online booking for all your travel needs across Kenya.
            Book your matatu tickets in minutes from anywhere, anytime.
          </p>
          
          {/* Search Form */}
          <Card className="mb-6 sm:mb-8">
            <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
              <Form action={searchRoutesAction} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <FormSelectField
                    name="origin"
                    label="From"
                    required
                    placeholder="Select origin"
                    options={origins.map((o) => ({ value: o, label: o }))}
                  />
                  <FormSelectField
                    name="destination"
                    label="To"
                    required
                    placeholder="Select destination"
                    options={destinations.map((d) => ({ value: d, label: d }))}
                  />
                  <FormInputField
                    name="travelDate"
                    label="Travel Date"
                    type="date"
                    defaultValue={format(new Date(), "yyyy-MM-dd")}
                    min={format(new Date(), "yyyy-MM-dd")}
                  />
                  <FormInputField
                    name="passengers"
                    label="Passengers"
                    type="number"
                    min="1"
                    max="10"
                    defaultValue="1"
                  />
                </div>
                <FormSubmitButton className="w-full min-h-[44px] sm:min-h-[48px]">
                  <Search className="h-4 w-4 mr-2" />
                  Search Routes
                </FormSubmitButton>
              </Form>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-2">
            <Link href="/routes" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto min-h-[44px] sm:min-h-[48px]">View All Routes</Button>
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
