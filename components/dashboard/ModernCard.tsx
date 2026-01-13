"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface ModernCardProps {
  title?: string
  description?: string
  children: ReactNode
  className?: string
  headerPattern?: "purple" | "blue" | "green" | "orange" | "red" | "none"
  action?: ReactNode
}

const headerPatterns = {
  purple: "bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600",
  blue: "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600",
  green: "bg-gradient-to-br from-green-400 via-green-500 to-green-600",
  orange: "bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600",
  red: "bg-gradient-to-br from-red-400 via-red-500 to-red-600",
  none: "",
}

const patternSvg =
  "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"

export function ModernCard({
  title,
  description,
  children,
  className,
  headerPattern = "purple",
  action,
}: ModernCardProps) {
  return (
    <Card
      className={cn(
        "overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 h-full flex flex-col",
        className,
      )}
    >
      {headerPattern !== "none" && (
        <div className={cn("h-20 sm:h-24 relative flex-shrink-0", headerPatterns[headerPattern])}>
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("${patternSvg}")`,
              backgroundSize: "60px 60px",
            }}
          />
          {(title || action) && (
            <div className="relative h-full flex items-center justify-between px-4 sm:px-6 gap-3">
              {title && (
                <div className="min-w-0 flex-1">
                  <h3 className="text-base sm:text-lg font-bold text-white truncate">{title}</h3>
                  {description && <p className="text-xs sm:text-sm text-white/80 mt-1 truncate">{description}</p>}
                </div>
              )}
              {action && <div className="text-white flex-shrink-0">{action}</div>}
            </div>
          )}
        </div>
      )}

      {headerPattern === "none" && (title || description) && (
        <CardHeader className="pb-3 sm:pb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              {title && <CardTitle className="text-base sm:text-lg">{title}</CardTitle>}
              {description && <CardDescription className="text-xs sm:text-sm">{description}</CardDescription>}
            </div>
            {action && <div className="flex-shrink-0">{action}</div>}
          </div>
        </CardHeader>
      )}

      <CardContent className={cn("flex-1", headerPattern !== "none" && !title ? "pt-6" : "")}>{children}</CardContent>
    </Card>
  )
}
