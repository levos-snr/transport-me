"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Bus, Users, Calendar } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import type { Doc } from "@/convex/_generated/dataModel";

interface RouteScheduleCardProps {
  schedule: Doc<"schedules">;
  routeId: string;
  date: string;
  onBookClick?: () => void;
}

export function RouteScheduleCard({
  schedule,
  routeId,
  date,
  onBookClick,
}: RouteScheduleCardProps) {
  const availabilityPercentage = (schedule.availableSeats / schedule.totalSeats) * 100;
  const isLowAvailability = availabilityPercentage < 20;
  const isFull = schedule.availableSeats === 0;

  const getAvailabilityColor = () => {
    if (isFull) return "text-red-600";
    if (isLowAvailability) return "text-yellow-600";
    return "text-green-600";
  };

  const handleBookClick = () => {
    if (onBookClick) {
      onBookClick();
    }
  };

  return (
    <Card className={`hover:shadow-lg transition-shadow ${isFull ? "opacity-75" : ""}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {schedule.departureTime} - {schedule.arrivalTime}
          </CardTitle>
          <span className={`text-sm font-semibold ${getAvailabilityColor()}`}>
            {isFull ? "Full" : `${schedule.availableSeats} seats`}
          </span>
        </div>
        <CardDescription>
          {format(new Date(date), "MMM dd, yyyy")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Capacity:</span>
              <span className="font-medium">
                {schedule.availableSeats} / {schedule.totalSeats}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Bus className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Status:</span>
              <span className={`font-medium ${
                schedule.status === "scheduled" ? "text-green-600" :
                schedule.status === "departed" ? "text-blue-600" :
                schedule.status === "cancelled" ? "text-red-600" :
                "text-gray-600"
              }`}>
                {schedule.status || "scheduled"}
              </span>
            </div>
          </div>

          {/* Availability Bar */}
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                isFull ? "bg-red-500" :
                isLowAvailability ? "bg-yellow-500" :
                "bg-green-500"
              }`}
              style={{ width: `${availabilityPercentage}%` }}
            />
          </div>

          {/* Book Button */}
          {isFull ? (
            <Button disabled className="w-full" variant="outline">
              Fully Booked
            </Button>
          ) : (
            <Link href={`/book/${routeId}?date=${date}&schedule=${schedule._id}`}>
              <Button className="w-full" onClick={handleBookClick}>
                Book Now
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

