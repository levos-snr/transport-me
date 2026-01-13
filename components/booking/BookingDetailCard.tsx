"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MapPin, CreditCard, User, Phone, Edit, X } from "lucide-react"
import Link from "next/link"
import type { Doc } from "@/convex/_generated/dataModel"

interface BookingDetailCardProps {
  booking: Doc<"bookings">
  route?: Doc<"routes">
  schedule?: Doc<"schedules">
  showActions?: boolean
  onEdit?: () => void
  onCancel?: () => void
  onDownload?: () => void
  onPrint?: () => void
}

export function BookingDetailCard({
  booking,
  route,
  schedule,
  showActions = true,
  onEdit,
  onCancel,
  onDownload,
  onPrint,
}: BookingDetailCardProps) {
  const canEdit = booking.status === "pending" || booking.status === "confirmed"

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card className="h-full min-h-[380px] shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col">
      <CardHeader className="pb-3 sm:pb-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-sm sm:text-base break-words">
              <span className="text-xs sm:text-sm text-muted-foreground">Code:</span>
              <span className="font-mono text-xs sm:text-sm">{booking.bookingCode}</span>
            </CardTitle>
            {route && (
              <CardDescription className="mt-1 text-xs sm:text-sm">
                {route.origin} → {route.destination}
              </CardDescription>
            )}
          </div>
          <span
            className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 ${getStatusColor(booking.status)}`}
          >
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col">
        <div className="space-y-2 sm:space-y-3 flex-1">
          {route && (
            <div className="flex items-start gap-2 p-2.5 sm:p-3 bg-muted/50 rounded-lg">
              <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-xs sm:text-sm break-words">
                  {route.origin} → {route.destination}
                </p>
                <p className="text-xs text-muted-foreground">
                  {route.distance} km • {route.duration} min
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
            <div className="flex items-start gap-2 p-2.5 sm:p-3 bg-muted/50 rounded-lg">
              <User className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Passenger</p>
                <p className="font-semibold text-xs sm:text-sm break-words">{booking.passengerName}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 p-2.5 sm:p-3 bg-muted/50 rounded-lg">
              <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-semibold text-xs sm:text-sm truncate">{booking.passengerPhone}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-t pt-2.5 sm:pt-3 mt-2.5 sm:mt-3">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className="font-semibold text-xs sm:text-sm">KES {booking.amount.toLocaleString()}</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-muted-foreground">Payment</p>
              <p
                className={`font-semibold text-xs sm:text-sm ${
                  booking.paymentStatus === "paid"
                    ? "text-green-600"
                    : booking.paymentStatus === "pending"
                      ? "text-yellow-600"
                      : "text-red-600"
                }`}
              >
                {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
              </p>
            </div>
          </div>
        </div>

        {showActions && (
          <div className="flex flex-wrap gap-2 pt-3 sm:pt-4 border-t mt-auto">
            {canEdit && onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={onEdit}
                className="flex-1 min-w-[70px] text-xs sm:text-sm h-8 sm:h-9 bg-transparent"
              >
                <Edit className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span>Edit</span>
              </Button>
            )}
            {canEdit && onCancel && (
              <Button
                variant="destructive"
                size="sm"
                onClick={onCancel}
                className="flex-1 min-w-[70px] text-xs sm:text-sm h-8 sm:h-9"
              >
                <X className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span>Cancel</span>
              </Button>
            )}
            <Link href={`/dashboard/bookings/${booking._id}`} className="flex-1 min-w-[70px]">
              <Button variant="outline" size="sm" className="w-full text-xs sm:text-sm h-8 sm:h-9 bg-transparent">
                View
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
