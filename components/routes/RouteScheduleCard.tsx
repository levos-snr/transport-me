"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bus, Users } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import type { Doc } from "@/convex/_generated/dataModel"

interface RouteScheduleCardProps {
  schedule: Doc<"schedules">
  routeId: string
  date: string
  onBookClick?: () => void
}

export function RouteScheduleCard({ schedule, routeId, date, onBookClick }: RouteScheduleCardProps) {
  const availabilityPercentage = (schedule.availableSeats / schedule.totalSeats) * 100
  const isLowAvailability = availabilityPercentage < 20
  const isFull = schedule.availableSeats === 0

  const getAvailabilityColor = () => {
    if (isFull) return "text-red-600"
    if (isLowAvailability) return "text-yellow-600"
    return "text-green-600"
  }

  const handleBookClick = () => {
    if (onBookClick) {
      onBookClick()
    }
  }

  return (
    <Card
      className={`h-full min-h-[280px] hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 flex flex-col overflow-hidden ${isFull ? "opacity-75" : ""}`}
    >
      <CardHeader className="pb-3 sm:pb-4 flex-shrink-0 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base sm:text-lg font-bold">
              {schedule.departureTime} - {schedule.arrivalTime}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm mt-1">
              {format(new Date(date), "MMM dd, yyyy")}
            </CardDescription>
          </div>
          <span
            className={`text-xs sm:text-sm font-semibold whitespace-nowrap flex-shrink-0 ${getAvailabilityColor()}`}
          >
            {isFull ? "Full" : `${schedule.availableSeats} seats`}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-w-0">
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <Users className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground truncate">Capacity:</span>
              <span className="font-medium whitespace-nowrap">
                {schedule.availableSeats} / {schedule.totalSeats}
              </span>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Bus className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground truncate">Status:</span>
              <span
                className={`font-medium whitespace-nowrap ${
                  schedule.status === "scheduled"
                    ? "text-green-600"
                    : schedule.status === "departed"
                      ? "text-blue-600"
                      : schedule.status === "cancelled"
                        ? "text-red-600"
                        : "text-muted-foreground"
                }`}
              >
                {schedule.status || "scheduled"}
              </span>
            </div>
          </div>

          {/* Availability Bar */}
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                isFull ? "bg-red-500" : isLowAvailability ? "bg-yellow-500" : "bg-green-500"
              }`}
              style={{ width: `${availabilityPercentage}%` }}
            />
          </div>

          {/* Book Button */}
          {isFull ? (
            <Button disabled className="w-full mt-auto bg-transparent" variant="outline">
              Fully Booked
            </Button>
          ) : (
            <Link href={`/book/${routeId}?date=${date}&schedule=${schedule._id}`} className="w-full mt-auto">
              <Button className="w-full" onClick={handleBookClick}>
                Book Now
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
