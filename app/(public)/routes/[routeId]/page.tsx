"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { use } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  DollarSign, 
  Bus,
  Calendar,
  Route as RouteIcon
} from "lucide-react";
import Link from "next/link";
import { format, addDays } from "date-fns";
import { RouteScheduleCard } from "@/components/routes/RouteScheduleCard";
import { useState, useEffect, useRef } from "react";
import type { Id } from "@/convex/_generated/dataModel";
import posthog from "posthog-js";

function RouteDetailContent({ routeId }: { routeId: string }) {
  const route = useQuery(api.routes.getById, { routeId: routeId as Id<"routes"> });
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const hasTrackedView = useRef(false);
  
  // Get schedules for the next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => 
    format(addDays(new Date(), i), "yyyy-MM-dd")
  );

  const schedulesByDate = dates.map(date => ({
    date,
    schedules: useQuery(
      api.schedules.getByRouteAndDate,
      route ? { routeId: route._id, date } : "skip"
    ) || []
  }));

  if (route === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading route details...</p>
        </div>
      </div>
    );
  }

  if (!route) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Route not found</p>
          <Link href="/routes">
            <Button>Back to Routes</Button>
          </Link>
        </div>
      </div>
    );
  }

  const allSchedules = schedulesByDate.flatMap(({ schedules }) => schedules);
  const selectedDateSchedules = schedulesByDate.find(
    ({ date }) => date === selectedDate
  )?.schedules || [];

  // PostHog: Track route details viewed (once per component mount when route data is available)
  useEffect(() => {
    if (route && !hasTrackedView.current) {
      hasTrackedView.current = true;
      posthog.capture("route_details_viewed", {
        route_id: routeId,
        origin: route.origin,
        destination: route.destination,
        fare: route.fare,
        distance: route.distance,
        duration: route.duration,
        vehicle_type: route.vehicleType,
      });
    }
  }, [route, routeId]);

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link href="/routes">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">Route Details</h1>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Route Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl mb-2">
                  {route.origin} → {route.destination}
                </CardTitle>
                <CardDescription className="text-lg">
                  {route.distance} km • {route.duration} minutes
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-2xl font-bold text-primary">
                  <DollarSign className="h-6 w-6" />
                  <span>KES {route.fare.toLocaleString()}</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">per passenger</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Stops */}
              {route.stops && route.stops.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <RouteIcon className="h-5 w-5" />
                    Stops
                  </h3>
                  <div className="space-y-2">
                    {route.stops.map((stop, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary"></div>
                        <span>{stop}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Amenities */}
              {route.amenities && route.amenities.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Bus className="h-5 w-5" />
                    Amenities
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {route.amenities.map((amenity, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Vehicle Type */}
              {route.vehicleType && (
                <div>
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Bus className="h-5 w-5" />
                    Vehicle Type
                  </h3>
                  <p className="capitalize">{route.vehicleType}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Date Selector */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Select Travel Date</CardTitle>
            <CardDescription>Choose a date to view available schedules</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {dates.map((date) => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                    selectedDate === date
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80"
                  }`}
                >
                  <div className="text-sm">
                    {format(new Date(date), "EEE")}
                  </div>
                  <div className="text-lg">
                    {format(new Date(date), "dd")}
                  </div>
                  <div className="text-xs opacity-75">
                    {format(new Date(date), "MMM")}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Schedules for Selected Date */}
        <div>
          <h2 className="text-2xl font-bold mb-4">
            Available Schedules - {format(new Date(selectedDate), "MMMM dd, yyyy")}
          </h2>
          {selectedDateSchedules.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  No schedules available for this date. Please select another date.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedDateSchedules.map((schedule) => (
                <RouteScheduleCard
                  key={schedule._id}
                  schedule={schedule}
                  routeId={routeId}
                  date={selectedDate}
                />
              ))}
            </div>
          )}
        </div>

        {/* Quick Book Button */}
        {selectedDateSchedules.length > 0 && (
          <div className="mt-6 text-center">
            <Link href={`/book/${routeId}?date=${selectedDate}`}>
              <Button size="lg">
                Book This Route
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RouteDetailPage({
  params,
}: {
  params: Promise<{ routeId: string }>;
}) {
  const { routeId } = use(params);
  return (
    <ConvexProvider client={convex}>
      <RouteDetailContent routeId={routeId} />
    </ConvexProvider>
  );
}
