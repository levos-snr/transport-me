"use client"

import type React from "react"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, Clock, DollarSign, Bus, Heart } from "lucide-react"
import { useMutation, useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useUser } from "@clerk/nextjs"
import { useState } from "react"
import type { Route } from "@/types"
import type { Id } from "@/convex/_generated/dataModel"
import { trackEvent } from "@/lib/posthog"

interface RouteCardProps {
  route: Route
  onRouteClick?: () => void
}

export function RouteCard({ route, onRouteClick }: RouteCardProps) {
  const { user } = useUser()
  const isSaved = useQuery(
    api.savedRoutes.isSaved,
    user && route._id ? { userId: user.id, routeId: route._id as Id<"routes"> } : "skip",
  )
  const saveRoute = useMutation(api.savedRoutes.save)
  const removeSavedRoute = useMutation(api.savedRoutes.remove)
  const [isSaving, setIsSaving] = useState(false)

  const handleSaveRoute = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user || !route._id) return

    setIsSaving(true)
    try {
      if (isSaved) {
        await removeSavedRoute({ userId: user.id, routeId: route._id as Id<"routes"> })
        trackEvent("route_unsaved", { route_id: route._id })
      } else {
        await saveRoute({ userId: user.id, routeId: route._id as Id<"routes"> })
        trackEvent("route_saved", { route_id: route._id })
      }
    } catch (error) {
      console.error("Failed to save route:", error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card className="h-full min-h-[340px] hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 flex flex-col overflow-hidden">
      <CardHeader className="pb-3 sm:pb-4 flex-shrink-0 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg sm:text-xl font-bold break-words">
              {route.origin} → {route.destination}
            </CardTitle>
            <CardDescription className="mt-2 text-xs sm:text-sm">
              {route.distance} km • {route.duration} minutes
            </CardDescription>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {user && (
              <Button variant="ghost" size="sm" onClick={handleSaveRoute} disabled={isSaving} className="p-1 h-auto">
                <Heart
                  className={`h-5 w-5 sm:h-6 sm:w-6 ${isSaved ? "text-red-500 fill-red-500" : "text-muted-foreground"}`}
                />
              </Button>
            )}
            <Bus className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-w-0">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span>{route.stops.length} stops</span>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <Clock className="h-4 w-4 flex-shrink-0" />
            <span>Duration: {route.duration} min</span>
          </div>
          {route.amenities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {route.amenities.map((amenity, idx) => (
                <span key={idx} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-md whitespace-nowrap">
                  {amenity}
                </span>
              ))}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mt-auto pt-3 border-t flex-shrink-0">
        <div className="flex items-center gap-1">
          <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-success flex-shrink-0" />
          <span className="text-xl sm:text-2xl font-bold">KES {route.fare.toLocaleString()}</span>
        </div>
        <Link href={`/book/${route._id}`} onClick={onRouteClick} className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">Book Now</Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
