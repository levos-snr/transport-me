import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"
import { TrendingUp } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon?: LucideIcon
  trend?: string
  color?: string
}

export function StatsCard({ title, value, description, icon: Icon, trend, color }: StatsCardProps) {
  return (
    <Card className="h-full min-h-[140px] hover:shadow-md transition-shadow flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 sm:pb-3">
        <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {Icon && <Icon className={`h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 ${color || "text-muted-foreground"}`} />}
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between py-2">
        <div>
          <div className="text-2xl sm:text-3xl font-bold mb-1">{value}</div>
          {description && <CardDescription className="text-xs sm:text-sm mb-2">{description}</CardDescription>}
        </div>
        {trend && (
          <div className="flex items-center gap-1 text-xs text-primary">
            <TrendingUp className="h-3 w-3" />
            <span>{trend}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
