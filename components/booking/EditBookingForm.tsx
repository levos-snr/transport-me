"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { Calendar, AlertCircle } from "lucide-react";
import type { Doc } from "@/convex/_generated/dataModel";
import type { Id } from "@/convex/_generated/dataModel";

const editBookingSchema = z.object({
  travelDate: z.string().min(1, "Travel date is required"),
  scheduleId: z.string().min(1, "Schedule is required"),
  seatNumber: z.number().min(1, "Seat number is required"),
  numberOfSeats: z.number().min(1).max(10),
  passengerName: z.string().min(1, "Name is required"),
  passengerPhone: z.string().min(1, "Phone is required"),
  passengerEmail: z.string().email("Invalid email"),
});

type EditBookingFormData = z.infer<typeof editBookingSchema>;

interface EditBookingFormProps {
  booking: Doc<"bookings">;
  route: Doc<"routes">;
  schedule: Doc<"schedules">;
  availableSchedules: Doc<"schedules">[];
  onSubmit: (data: EditBookingFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  occupiedSeats?: number[];
}

export function EditBookingForm({
  booking,
  route,
  schedule: currentSchedule,
  availableSchedules,
  onSubmit,
  onCancel,
  isLoading = false,
  occupiedSeats = [],
}: EditBookingFormProps) {
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>(
    currentSchedule._id
  );
  const [selectedSeatNumber, setSelectedSeatNumber] = useState<number>(
    booking.seatNumber
  );
  const [numberOfSeats, setNumberOfSeats] = useState<number>(
    booking.numberOfSeats || 1
  );
  const [priceDifference, setPriceDifference] = useState<number>(0);

  const selectedSchedule = availableSchedules.find(
    (s) => s._id === selectedScheduleId
  ) || currentSchedule;

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<EditBookingFormData>({
    resolver: zodResolver(editBookingSchema),
    defaultValues: {
      travelDate: booking.travelDate,
      scheduleId: currentSchedule._id,
      seatNumber: booking.seatNumber,
      numberOfSeats: booking.numberOfSeats || 1,
      passengerName: booking.passengerName,
      passengerPhone: booking.passengerPhone,
      passengerEmail: booking.passengerEmail,
    },
  });

  const watchedScheduleId = watch("scheduleId");
  const watchedNumberOfSeats = watch("numberOfSeats");

  useEffect(() => {
    if (watchedScheduleId) {
      setSelectedScheduleId(watchedScheduleId);
    }
  }, [watchedScheduleId]);

  useEffect(() => {
    // Calculate price difference
    const newAmount = route.fare * (watchedNumberOfSeats || 1);
    const oldAmount = booking.amount;
    const discount = booking.discountAmount || 0;
    const actualOldAmount = oldAmount + discount; // Original amount before discount
    setPriceDifference(newAmount - actualOldAmount);
  }, [watchedScheduleId, watchedNumberOfSeats, route.fare, booking.amount, booking.discountAmount]);

  const availableSeats = Array.from(
    { length: selectedSchedule.totalSeats },
    (_, i) => i + 1
  ).filter((seat) => {
    // Filter out occupied seats
    if (occupiedSeats.includes(seat)) {
      // Allow current booking's seats
      if (seat >= booking.seatNumber && 
          seat < booking.seatNumber + (booking.numberOfSeats || 1)) {
        return true;
      }
      return false;
    }
    return true;
  });

  const handleFormSubmit = async (data: EditBookingFormData) => {
    await onSubmit({
      ...data,
      scheduleId: selectedScheduleId,
      seatNumber: selectedSeatNumber,
      numberOfSeats,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Booking</CardTitle>
        <CardDescription>
          Update your booking details. Changes may affect the total amount.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
          {/* Travel Date */}
          <div>
            <Label htmlFor="travelDate">Travel Date *</Label>
            <Input
              type="date"
              id="travelDate"
              {...register("travelDate")}
              min={new Date().toISOString().split("T")[0]}
            />
            {errors.travelDate && (
              <p className="text-destructive text-sm mt-1">
                {errors.travelDate.message}
              </p>
            )}
          </div>

          {/* Schedule Selection */}
          <div>
            <Label htmlFor="scheduleId">Schedule *</Label>
            <Select
              id="scheduleId"
              {...register("scheduleId")}
              value={selectedScheduleId}
              onChange={(e) => {
                setValue("scheduleId", e.target.value);
                setSelectedScheduleId(e.target.value);
              }}
            >
              {availableSchedules.map((sched) => (
                <option key={sched._id} value={sched._id}>
                  {sched.departureTime} - {sched.arrivalTime} (
                  {sched.availableSeats} seats available)
                </option>
              ))}
            </Select>
            {errors.scheduleId && (
              <p className="text-destructive text-sm mt-1">
                {errors.scheduleId.message}
              </p>
            )}
          </div>

          {/* Number of Seats */}
          <div>
            <Label htmlFor="numberOfSeats">Number of Seats *</Label>
            <Input
              type="number"
              id="numberOfSeats"
              min="1"
              max="10"
              {...register("numberOfSeats", { valueAsNumber: true })}
              onChange={(e) => {
                const seats = parseInt(e.target.value) || 1;
                setNumberOfSeats(seats);
                setValue("numberOfSeats", seats);
              }}
            />
            {errors.numberOfSeats && (
              <p className="text-destructive text-sm mt-1">
                {errors.numberOfSeats.message}
              </p>
            )}
          </div>

          {/* Seat Selection */}
          <div>
            <Label>Select Seat Number *</Label>
            <div className="grid grid-cols-10 gap-2 mt-2">
              {availableSeats.map((seat) => {
                const isSelected = seat === selectedSeatNumber;
                const isOccupied = occupiedSeats.includes(seat) &&
                  !(seat >= booking.seatNumber && 
                    seat < booking.seatNumber + (booking.numberOfSeats || 1));
                const isInRange = seat >= selectedSeatNumber &&
                  seat < selectedSeatNumber + numberOfSeats;

                return (
                  <button
                    key={seat}
                    type="button"
                    onClick={() => {
                      setSelectedSeatNumber(seat);
                      setValue("seatNumber", seat);
                    }}
                    disabled={isOccupied}
                    className={`
                      w-10 h-10 rounded text-sm font-medium transition-all
                      ${isSelected || isInRange
                        ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                        : isOccupied
                        ? "bg-destructive/50 text-destructive-foreground cursor-not-allowed opacity-70"
                        : "bg-muted hover:bg-muted/80 text-foreground"
                      }
                    `}
                  >
                    {seat}
                  </button>
                );
              })}
            </div>
            {errors.seatNumber && (
              <p className="text-destructive text-sm mt-1">
                {errors.seatNumber.message}
              </p>
            )}
          </div>

          {/* Passenger Details */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="passengerName">Passenger Name *</Label>
              <Input id="passengerName" {...register("passengerName")} />
              {errors.passengerName && (
                <p className="text-destructive text-sm mt-1">
                  {errors.passengerName.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="passengerPhone">Phone Number *</Label>
              <Input id="passengerPhone" {...register("passengerPhone")} />
              {errors.passengerPhone && (
                <p className="text-destructive text-sm mt-1">
                  {errors.passengerPhone.message}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="passengerEmail">Email *</Label>
              <Input
                type="email"
                id="passengerEmail"
                {...register("passengerEmail")}
              />
              {errors.passengerEmail && (
                <p className="text-destructive text-sm mt-1">
                  {errors.passengerEmail.message}
                </p>
              )}
            </div>
          </div>

          {/* Price Difference Alert */}
          {priceDifference !== 0 && (
            <div className={`p-4 rounded-lg flex items-start gap-2 ${
              priceDifference > 0
                ? "bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800"
                : "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
            }`}>
              <AlertCircle className={`h-5 w-5 mt-0.5 ${
                priceDifference > 0 ? "text-yellow-600" : "text-green-600"
              }`} />
              <div>
                <p className={`font-medium ${
                  priceDifference > 0 ? "text-yellow-800 dark:text-yellow-200" : "text-green-800 dark:text-green-200"
                }`}>
                  {priceDifference > 0 ? "Additional Amount" : "Refund Amount"}
                </p>
                <p className={`text-sm ${
                  priceDifference > 0 ? "text-yellow-700 dark:text-yellow-300" : "text-green-700 dark:text-green-300"
                }`}>
                  {priceDifference > 0 ? "+" : ""}KES {Math.abs(priceDifference).toLocaleString()}
                  {priceDifference > 0 && " will be charged"}
                  {priceDifference < 0 && " will be refunded"}
                </p>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

