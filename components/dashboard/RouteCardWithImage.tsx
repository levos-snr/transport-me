"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Bus, MapPin, Clock, DollarSign } from "lucide-react"
import { cn } from "@/lib/utils"

interface RouteCardWithImageProps {
  origin: string
  destination: string
  distance: number
  duration: number
  fare: number
  className?: string
  gradient?: string
}

const routeGradients = [
  "from-blue-500 via-blue-600 to-indigo-600",
  "from-purple-500 via-purple-600 to-pink-600",
  "from-green-500 via-green-600 to-emerald-600",
  "from-orange-500 via-orange-600 to-red-600",
  "from-teal-500 via-teal-600 to-cyan-600",
]

export function RouteCardWithImage({
  origin,
  destination,
  distance,
  duration,
  fare,
  className,
  gradient,
}: RouteCardWithImageProps) {
  const selectedGradient = gradient || routeGradients[Math.floor(Math.random() * routeGradients.length)]

  const patternSvg =
    "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"

  return (
    <Card
      className={cn(
        "relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer h-full min-h-[240px] flex flex-col justify-between",
        className,
      )}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("${patternSvg}")`,
          backgroundSize: "60px 60px",
        }}
      />

      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br",
          selectedGradient,
          "opacity-90 group-hover:opacity-100 transition-opacity",
        )}
      />

      <div className="absolute top-3 sm:top-4 right-3 sm:right-4 p-2 sm:p-3 rounded-xl bg-white/20 backdrop-blur-sm">
        <Bus className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
      </div>

      <CardContent className="relative p-4 sm:p-6 flex flex-col gap-4 h-full">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-white/80 flex-shrink-0" />
            <span className="text-xs font-medium text-white/80 uppercase tracking-wide">Route</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white break-words">
            {origin} → {destination}
          </h3>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-3 border-t border-white/20">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-white/70 flex-shrink-0" />
              <p className="text-xs text-white/70">Distance</p>
            </div>
            <p className="text-sm font-semibold text-white">{distance} km</p>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-white/70 flex-shrink-0" />
              <p className="text-xs text-white/70">Duration</p>
            </div>
            <p className="text-sm font-semibold text-white">{duration} min</p>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1">
              <DollarSign className="h-3 w-3 text-white/70 flex-shrink-0" />
              <p className="text-xs text-white/70">Fare</p>
            </div>
            <p className="text-sm font-semibold text-white">KES {fare.toLocaleString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
