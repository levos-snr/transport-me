"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Bus, MapPin, Clock, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

interface RouteCardWithImageProps {
  origin: string;
  destination: string;
  distance: number;
  duration: number;
  fare: number;
  className?: string;
  gradient?: string;
}

const routeGradients = [
  "from-blue-500 via-blue-600 to-indigo-600",
  "from-purple-500 via-purple-600 to-pink-600",
  "from-green-500 via-green-600 to-emerald-600",
  "from-orange-500 via-orange-600 to-red-600",
  "from-teal-500 via-teal-600 to-cyan-600",
];

export function RouteCardWithImage({
  origin,
  destination,
  distance,
  duration,
  fare,
  className,
  gradient,
}: RouteCardWithImageProps) {
  const selectedGradient = gradient || routeGradients[Math.floor(Math.random() * routeGradients.length)];
  
  const patternSvg = "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";

  return (
    <Card className={cn("relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer", className)}>
      {/* Pattern Background */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("${patternSvg}")`,
          backgroundSize: "60px 60px",
        }}
      />
      
      {/* Gradient Overlay */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-br",
        selectedGradient,
        "opacity-90 group-hover:opacity-100 transition-opacity"
      )} />
      
      {/* Bus Icon */}
      <div className="absolute top-4 right-4 p-3 rounded-xl bg-white/20 backdrop-blur-sm">
        <Bus className="h-6 w-6 text-white" />
      </div>
      
      <CardContent className="relative p-6 pt-12">
        <div className="space-y-4">
          {/* Route */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="h-4 w-4 text-white/80" />
              <span className="text-xs font-medium text-white/80 uppercase tracking-wide">Route</span>
            </div>
            <h3 className="text-xl font-bold text-white">
              {origin} → {destination}
            </h3>
          </div>
          
          {/* Details Grid */}
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/20">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-white/70" />
              <div>
                <p className="text-xs text-white/70">Distance</p>
                <p className="text-sm font-semibold text-white">{distance} km</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-white/70" />
              <div>
                <p className="text-xs text-white/70">Duration</p>
                <p className="text-sm font-semibold text-white">{duration} min</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-white/70" />
              <div>
                <p className="text-xs text-white/70">Fare</p>
                <p className="text-sm font-semibold text-white">KES {fare.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

