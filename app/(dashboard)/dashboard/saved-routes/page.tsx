"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MapPin, Clock, DollarSign, Trash2, BookOpen } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { trackEvent } from "@/lib/posthog";

export default function SavedRoutesPage() {
  const { user } = useUser();
  const savedRoutes = useQuery(
    api.savedRoutes.getByUser,
    user ? { userId: user.id } : "skip"
  );
  const removeSavedRoute = useMutation(api.savedRoutes.remove);

  const handleRemove = async (saved: any) => {
    if (!confirm("Remove this saved route?")) return;

    try {
      await removeSavedRoute({ userId: user!.id, routeId: saved.routeId });
      trackEvent("saved_route_removed", {
        saved_route_id: saved._id,
        route_id: saved.routeId,
      });
    } catch (error) {
      console.error("Failed to remove saved route:", error);
      alert("Failed to remove saved route");
    }
  };

  const handleQuickBook = (routeId: string) => {
    trackEvent("quick_book_initiated", {
      route_id: routeId,
      source: "saved_routes",
    });
    window.location.href = `/book/${routeId}`;
  };

  if (savedRoutes === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading saved routes...</p>
        </div>
      </div>
    );
  }

  if (!savedRoutes || savedRoutes.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardContent className="py-16 text-center">
                <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-2xl font-bold mb-2">No Saved Routes</h2>
                <p className="text-muted-foreground mb-6">
                  Save your frequently used routes for quick booking
                </p>
                <Link href="/routes">
                  <Button>Browse Routes</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Saved Routes</h1>
            <p className="text-muted-foreground">
              Your frequently used routes for quick booking
            </p>
          </div>

          <div className="grid gap-4">
            {savedRoutes.map((saved) => {
              const route = saved.route;
              if (!route) return null;

              return (
                <Card key={saved._id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2">
                          <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                          {saved.nickname || `${route.origin} → ${route.destination}`}
                        </CardTitle>
                        <CardDescription>
                          {route.origin} → {route.destination}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemove(saved)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{route.distance} km</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{route.duration} minutes</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">KES {route.fare.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleQuickBook(route._id)}
                        className="flex-1"
                      >
                        Book Now
                      </Button>
                      <Link href={`/routes?origin=${route.origin}&destination=${route.destination}`}>
                        <Button variant="outline">View Schedule</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

