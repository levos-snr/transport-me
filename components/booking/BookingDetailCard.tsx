"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  MapPin, 
  CreditCard, 
  User, 
  Phone, 
  Mail,
  Edit,
  X,
  Download,
  Printer
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import type { Doc } from "@/convex/_generated/dataModel";
import type { Id } from "@/convex/_generated/dataModel";

interface BookingDetailCardProps {
  booking: Doc<"bookings">;
  route?: Doc<"routes">;
  schedule?: Doc<"schedules">;
  showActions?: boolean;
  onEdit?: () => void;
  onCancel?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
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
  const canEdit = booking.status === "pending" || booking.status === "confirmed";

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Booking Code: <span className="font-mono">{booking.bookingCode}</span>
            </CardTitle>
            <CardDescription>
              {route && `${route.origin} → ${route.destination}`}
            </CardDescription>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Route Information */}
          {route && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-semibold">
                  {route.origin} → {route.destination}
                </p>
                <p className="text-sm text-muted-foreground">
                  {route.distance} km • {route.duration} minutes
                </p>
              </div>
            </div>
          )}

          {/* Schedule Information */}
          {schedule && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Travel Date</p>
                  <p className="font-semibold">
                    {format(new Date(booking.travelDate), "MMM dd, yyyy")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Departure</p>
                  <p className="font-semibold">{schedule.departureTime}</p>
                </div>
              </div>
            </div>
          )}

          {/* Passenger Information */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Passenger</p>
                <p className="font-semibold">{booking.passengerName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-semibold">{booking.passengerPhone}</p>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="flex items-center justify-between border-t pt-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Amount</p>
                <p className="font-semibold text-lg">KES {booking.amount.toLocaleString()}</p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Payment Status</p>
              <p className={`font-semibold ${
                booking.paymentStatus === "paid" ? "text-green-600" : 
                booking.paymentStatus === "pending" ? "text-yellow-600" : 
                "text-red-600"
              }`}>
                {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
              </p>
            </div>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex gap-2 pt-4 border-t">
              {canEdit && onEdit && (
                <Button variant="outline" size="sm" onClick={onEdit} className="flex-1">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
              )}
              {canEdit && onCancel && (
                <Button variant="destructive" size="sm" onClick={onCancel} className="flex-1">
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              )}
              {onDownload && (
                <Button variant="outline" size="sm" onClick={onDownload}>
                  <Download className="h-4 w-4" />
                </Button>
              )}
              {onPrint && (
                <Button variant="outline" size="sm" onClick={onPrint}>
                  <Printer className="h-4 w-4" />
                </Button>
              )}
              <Link href={`/dashboard/bookings/${booking._id}`} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  View Details
                </Button>
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

