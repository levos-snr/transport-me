"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertTriangle, X, Clock, DollarSign } from "lucide-react";
import { calculateRefund, formatRefundInfo } from "@/lib/refunds";
import { format } from "date-fns";

interface CancellationModalProps {
  booking: {
    _id: string;
    bookingCode: string;
    amount: number;
    travelDate: string;
    status: string;
  };
  schedule: {
    departureTime: string;
  } | null;
  onCancel: (reason?: string) => Promise<void>;
  onClose: () => void;
  isLoading?: boolean;
}

export function CancellationModal({
  booking,
  schedule,
  onCancel,
  onClose,
  isLoading = false,
}: CancellationModalProps) {
  const [reason, setReason] = useState("");
  const [selectedReason, setSelectedReason] = useState<string>("");

  const departureDateTime = schedule
    ? new Date(`${booking.travelDate}T${schedule.departureTime}`)
    : new Date(booking.travelDate);
  const now = new Date();
  const refundCalculation = calculateRefund(booking.amount, now, departureDateTime);

  const cancellationReasons = [
    "Change of plans",
    "Found a better option",
    "Emergency situation",
    "Double booking",
    "Other",
  ];

  const handleCancel = async () => {
    const finalReason = selectedReason === "Other" ? reason : selectedReason || reason;
    await onCancel(finalReason);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-6 w-6 text-destructive" />
              <div>
                <CardTitle>Cancel Booking</CardTitle>
                <CardDescription>
                  Booking Code: {booking.bookingCode}
                </CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Booking Details */}
          <div className="bg-muted rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Travel Date:</span>
              <span className="font-medium">
                {format(new Date(booking.travelDate), "MMM dd, yyyy")}
              </span>
            </div>
            {schedule && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Departure Time:</span>
                <span className="font-medium">{schedule.departureTime}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Amount Paid:</span>
              <span className="font-medium">KES {booking.amount.toLocaleString()}</span>
            </div>
          </div>

          {/* Refund Calculation */}
          <div
            className={`border rounded-lg p-4 ${
              refundCalculation.canRefund
                ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
            }`}
          >
            <div className="flex items-start gap-3">
              {refundCalculation.canRefund ? (
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
              )}
              <div className="flex-1">
                <h4 className="font-semibold mb-2">
                  {refundCalculation.canRefund ? "Refund Information" : "No Refund Available"}
                </h4>
                <p className="text-sm mb-3">{refundCalculation.reason}</p>
                {refundCalculation.canRefund && (
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Refund Amount:</span>
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        KES {refundCalculation.refundAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cancellation Fee:</span>
                      <span className="font-medium">
                        KES {refundCalculation.cancellationFee.toLocaleString()}
                      </span>
                    </div>
                    <div className="pt-2 border-t text-xs text-muted-foreground">
                      Refund will be processed to your original payment method within 3-5 business days.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Cancellation Reason */}
          <div className="space-y-3">
            <Label>Reason for Cancellation (Optional)</Label>
            <div className="grid grid-cols-2 gap-2">
              {cancellationReasons.map((cancelReason) => (
                <Button
                  key={cancelReason}
                  variant={selectedReason === cancelReason ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedReason(cancelReason)}
                  className="justify-start"
                >
                  {cancelReason}
                </Button>
              ))}
            </div>
            {selectedReason === "Other" && (
              <Textarea
                placeholder="Please provide more details..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
              />
            )}
          </div>

          {/* Time Until Departure Warning */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>
              {Math.round((departureDateTime.getTime() - now.getTime()) / (1000 * 60 * 60))} hours
              until departure
            </span>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} className="flex-1" disabled={isLoading}>
              Keep Booking
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? "Cancelling..." : "Confirm Cancellation"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

