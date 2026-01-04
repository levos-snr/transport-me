"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { convex } from "@/lib/convex";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Star,
  Bus,
  Wifi,
  Snowflake,
  Users,
  ArrowRight
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ReviewList } from "@/components/reviews/ReviewList";
import type { Id } from "@/convex/_generated/dataModel";

function RouteDetailsContent() {
  const params = useParams();
  const routeId = params.routeId as string;
  const route = useQuery(api.routes.getById, { routeId: routeId as Id<"routes"> });
  const reviews = useQuery(api.reviews.getByRoute, { routeId: routeId as Id<"routes"> });

  if (route === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading route...</p>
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

  const averageRating = reviews?.reduce((sum, r) => sum + r.rating, 0) / (reviews?.length || 1) || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-8">
          <Link href="/routes">
            <Button variant="ghost" className="mb-4">
              ← Back to Routes
            </Button>
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                {route.origin} → {route.destination}
              </h1>
              <div className="flex items-center gap-4 text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span>{averageRating.toFixed(1)}</span>
                  <span className="ml-1">({reviews?.length || 0} reviews)</span>
                </div>
                <span>•</span>
                <span>{route.distance} km</span>
                <span>•</span>
                <span>{route.duration} minutes</span>
              </div>
            </div>
            <Link href={`/book/${routeId}`}>
              <Button size="lg">
                Book Now
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Route Details */}
            <Card>
              <CardHeader>
                <CardTitle>Route Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-4">
                  <MapPin className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-semibold">Origin</p>
                    <p className="text-muted-foreground">{route.origin}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <MapPin className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-semibold">Destination</p>
                    <p className="text-muted-foreground">{route.destination}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <Clock className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-semibold">Estimated Duration</p>
                    <p className="text-muted-foreground">{route.duration} minutes</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <DollarSign className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <p className="font-semibold">Fare</p>
                    <p className="text-muted-foreground">KES {route.fare.toLocaleString()}</p>
                  </div>
                </div>
                {route.stops && route.stops.length > 0 && (
                  <div className="flex items-start gap-4">
                    <MapPin className="h-5 w-5 text-primary mt-1" />
                    <div>
                      <p className="font-semibold">Intermediate Stops</p>
                      <p className="text-muted-foreground">{route.stops.join(", ")}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Amenities */}
            {route.amenities && route.amenities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Amenities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {route.amenities.map((amenity) => {
                      let Icon = Bus;
                      if (amenity.toLowerCase().includes("wifi")) Icon = Wifi;
                      if (amenity.toLowerCase().includes("ac") || amenity.toLowerCase().includes("air")) Icon = Snowflake;
                      
                      return (
                        <div key={amenity} className="flex items-center gap-3">
                          <Icon className="h-5 w-5 text-primary" />
                          <span>{amenity}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>Reviews & Ratings</CardTitle>
                <CardDescription>
                  What passengers are saying about this route
                </CardDescription>
              </CardHeader>
              <CardContent>
                {reviews && reviews.length > 0 ? (
                  <ReviewList reviews={reviews} />
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    No reviews yet. Be the first to review this route!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Book</CardTitle>
              </CardHeader>
              <CardContent>
                <Link href={`/book/${routeId}`} className="block">
                  <Button className="w-full" size="lg">
                    Book This Route
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <p>✓ Instant confirmation</p>
                  <p>✓ Secure payment</p>
                  <p>✓ Mobile ticket</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Route Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Distance</span>
                  <span className="font-semibold">{route.distance} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-semibold">{route.duration} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Fare</span>
                  <span className="font-semibold text-primary">KES {route.fare.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rating</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{averageRating.toFixed(1)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RouteDetailsPage({
  params,
}: {
  params: { routeId: string };
}) {
  return (
    <ConvexProvider client={convex}>
      <RouteDetailsContent />
    </ConvexProvider>
  );
}

