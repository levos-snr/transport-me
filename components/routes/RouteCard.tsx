"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, DollarSign, Bus } from "lucide-react";
import type { Route } from "@/types";

interface RouteCardProps {
  route: Route;
  onRouteClick?: () => void;
}

export function RouteCard({ route, onRouteClick }: RouteCardProps) {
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
          <Bus className="h-6 w-6 text-blue-600" />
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

