"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Users } from "lucide-react";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import type { Id } from "@/convex/_generated/dataModel";

interface ScheduleSelectorProps {
  routeId: Id<"routes">;
  selectedDate: string;
  onSelectSchedule: (scheduleId: Id<"schedules">) => void;
  selectedScheduleId?: Id<"schedules">;
}

export function ScheduleSelector({
  routeId,
  selectedDate,
  onSelectSchedule,
  selectedScheduleId,
}: ScheduleSelectorProps) {
  // Use real-time subscription for live seat availability
  const schedules = useQuery(api.schedules.getByRouteAndDate, {
    routeId,
    date: selectedDate,
  });
  
  // This automatically updates in real-time via Convex subscriptions
  // No additional code needed - useQuery handles real-time updates

  if (schedules === undefined) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-muted-foreground">Loading schedules...</p>
      </div>
    );
  }

  if (schedules.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No schedules available for this date.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-foreground">Select Departure Time</h3>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
        {schedules.map((schedule) => (
          <Card
            key={schedule._id}
            className={`cursor-pointer transition-all ${
              selectedScheduleId === schedule._id
                ? "ring-2 ring-primary border-primary"
                : "hover:shadow-md hover:border-primary/50"
            }`}
            onClick={() => onSelectSchedule(schedule._id)}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg text-foreground">
                  {schedule.departureTime} - {schedule.arrivalTime}
                </CardTitle>
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    {schedule.availableSeats} / {schedule.totalSeats} seats available
                  </span>
                </div>
              </div>
              {schedule.availableSeats === 0 && (
                <p className="text-sm text-destructive mt-2">Fully booked</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

