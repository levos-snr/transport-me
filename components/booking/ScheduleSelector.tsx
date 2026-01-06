"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Users, Calendar } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useEffect, useState, useMemo } from "react";
import type { Id } from "@/convex/_generated/dataModel";

interface ScheduleSelectorProps {
  routeId: Id<"routes">;
  onSelectSchedule: (scheduleId: Id<"schedules">, date: string) => void;
  selectedScheduleId?: Id<"schedules">;
}

export function ScheduleSelector({
  routeId,
  onSelectSchedule,
  selectedScheduleId,
}: ScheduleSelectorProps) {
  // Get all schedules for this route
  const schedules = useQuery(api.schedules.getByRoute, {
    routeId,
  });
  
  // Group schedules by date
  const schedulesByDate = useMemo(() => {
    if (!schedules) return {};
    
    const grouped: Record<string, typeof schedules> = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    schedules.forEach((schedule) => {
      // Only show schedules from today onwards
      const scheduleDate = parseISO(schedule.date);
      if (scheduleDate >= today) {
        if (!grouped[schedule.date]) {
          grouped[schedule.date] = [];
        }
        grouped[schedule.date].push(schedule);
      }
    });
    
    // Sort dates
    const sortedDates = Object.keys(grouped).sort();
    const sortedGrouped: Record<string, typeof schedules> = {};
    sortedDates.forEach((date) => {
      sortedGrouped[date] = grouped[date].sort((a, b) => 
        a.departureTime.localeCompare(b.departureTime)
      );
    });
    
    return sortedGrouped;
  }, [schedules]);
  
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

  if (Object.keys(schedulesByDate).length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No upcoming schedules available for this route.</p>
          <p className="text-sm text-muted-foreground mt-2">Please check back later or contact support.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-foreground mb-2">Select Schedule</h3>
        <p className="text-sm text-muted-foreground">Choose your travel date and departure time</p>
      </div>
      
      {Object.entries(schedulesByDate).map(([date, dateSchedules]) => {
        const dateObj = parseISO(date);
        const hasAvailableSeats = dateSchedules.some(s => s.availableSeats > 0);
        
        return (
          <div key={date} className="space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b">
              <Calendar className="h-5 w-5 text-primary" />
              <h4 className="text-lg font-semibold text-foreground">
                {format(dateObj, "EEEE, MMMM d, yyyy")}
              </h4>
              {!hasAvailableSeats && (
                <span className="text-sm text-destructive font-medium ml-auto">
                  Fully Booked
                </span>
              )}
              {hasAvailableSeats && (
                <span className="text-sm text-green-600 dark:text-green-400 font-medium ml-auto">
                  Available
                </span>
              )}
            </div>
            
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {dateSchedules.map((schedule) => (
                <Card
                  key={schedule._id}
                  className={`cursor-pointer transition-all ${
                    selectedScheduleId === schedule._id
                      ? "ring-2 ring-primary border-primary"
                      : schedule.availableSeats === 0
                      ? "opacity-60 cursor-not-allowed"
                      : "hover:shadow-md hover:border-primary/50"
                  }`}
                  onClick={() => {
                    if (schedule.availableSeats > 0) {
                      onSelectSchedule(schedule._id, date);
                    }
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base text-foreground">
                        {schedule.departureTime}
                      </CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <CardDescription className="text-xs">
                      Arrives: {schedule.arrivalTime}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className={`text-sm ${
                        schedule.availableSeats === 0 
                          ? "text-destructive font-medium" 
                          : schedule.availableSeats <= 5
                          ? "text-orange-600 dark:text-orange-400 font-medium"
                          : "text-muted-foreground"
                      }`}>
                        {schedule.availableSeats === 0 
                          ? "Fully booked" 
                          : `${schedule.availableSeats} of ${schedule.totalSeats} seats`
                        }
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

