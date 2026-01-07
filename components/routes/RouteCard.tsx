"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, DollarSign, Bus, Heart } from "lucide-react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { useState } from "react";
import type { Route } from "@/types";
import type { Id } from "@/convex/_generated/dataModel";
import { trackEvent } from "@/lib/posthog";

interface RouteCardProps {
  route: Route;
  onRouteClick?: () => void;
}

export function RouteCard({ route, onRouteClick }: RouteCardProps) {
  const { user } = useUser();
  const isSaved = useQuery(
    api.savedRoutes.isSaved,
    user && route._id ? { userId: user.id, routeId: route._id as Id<"routes"> } : "skip"
  );
  const saveRoute = useMutation(api.savedRoutes.save);
  const removeSavedRoute = useMutation(api.savedRoutes.remove);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveRoute = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user || !route._id) return;

    setIsSaving(true);
    try {
      if (isSaved) {
        await removeSavedRoute({ userId: user.id, routeId: route._id as Id<"routes"> });
        trackEvent("route_unsaved", { route_id: route._id });
      } else {
        await saveRoute({ userId: user.id, routeId: route._id as Id<"routes"> });
        trackEvent("route_saved", { route_id: route._id });
      }
    } catch (error) {
      console.error("Failed to save route:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl">
              {route.origin} → {route.destination}
            </CardTitle>
            <CardDescription className="mt-2">
              {route.distance} km • {route.duration} minutes
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSaveRoute}
                disabled={isSaving}
                className="p-1"
              >
                <Heart
                  className={`h-5 w-5 ${isSaved ? "text-red-500 fill-red-500" : "text-gray-400"}`}
                />
              </Button>
            )}
            <Bus className="h-6 w-6 text-blue-600" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4" />
            <span>{route.stops.length} stops</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>Duration: {route.duration} min</span>
          </div>
          {route.amenities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {route.amenities.map((amenity, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded"
                >
                  {amenity}
                </span>
              ))}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div className="flex items-center gap-1">
          <DollarSign className="h-5 w-5 text-green-600" />
          <span className="text-2xl font-bold text-gray-900">
            KES {route.fare.toLocaleString()}
          </span>
        </div>
        <Link href={`/book/${route._id}`} onClick={onRouteClick}>
          <Button>Book Now</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}

