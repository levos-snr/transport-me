"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { AlertCircle, DollarSign, Calendar, User } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { format } from "date-fns";

interface ModifyBookingFormProps {
  booking: {
    _id: Id<"bookings">;
    routeId: Id<"routes">;
    scheduleId: Id<"schedules">;
    travelDate: string;
    seatNumber: number;
    passengerName: string;
    passengerPhone: string;
    passengerEmail: string;
    amount: number;
  };
  onModify: (changes: {
    newScheduleId?: Id<"schedules">;
    newTravelDate?: string;
    newSeatNumber?: number;
    newPassengerDetails?: {
      name?: string;
      phone?: string;
      email?: string;
    };
  }) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ModifyBookingForm({
  booking,
  onModify,
  onCancel,
  isLoading = false,
}: ModifyBookingFormProps) {
  const route = useQuery(api.routes.getById, { routeId: booking.routeId });
  const currentSchedule = useQuery(api.schedules.getById, { scheduleId: booking.scheduleId });
  const schedules = useQuery(api.schedules.getByRoute, { routeId: booking.routeId });

  const [newTravelDate, setNewTravelDate] = useState(booking.travelDate);
  const [newScheduleId, setNewScheduleId] = useState<Id<"schedules"> | undefined>();
  const [newSeatNumber, setNewSeatNumber] = useState(booking.seatNumber);
  const [newPassengerName, setNewPassengerName] = useState(booking.passengerName);
  const [newPassengerPhone, setNewPassengerPhone] = useState(booking.passengerPhone);
  const [newPassengerEmail, setNewPassengerEmail] = useState(booking.passengerEmail);
  const [modificationFee, setModificationFee] = useState(0);

  // Calculate modification fee
  useEffect(() => {
    let fee = 0;
    if (newTravelDate !== booking.travelDate) {
      fee += 50; // Date change fee
    }
    if (newScheduleId && newScheduleId !== booking.scheduleId) {
      fee += 100; // Schedule change fee
    }
    setModificationFee(fee);
  }, [newTravelDate, newScheduleId, booking.travelDate, booking.scheduleId]);

  // Filter available schedules for new date
  const availableSchedules = schedules?.filter((s) => {
    if (newTravelDate !== booking.travelDate) {
      return s.date === newTravelDate && s.availableSeats > 0;
    }
    return s._id !== booking.scheduleId && s.availableSeats > 0;
  }) || [];

  const handleSubmit = async () => {
    const changes: any = {};

    if (newTravelDate !== booking.travelDate) {
      changes.newTravelDate = newTravelDate;
    }

    if (newScheduleId && newScheduleId !== booking.scheduleId) {
      changes.newScheduleId = newScheduleId;
    }

    if (newSeatNumber !== booking.seatNumber) {
      changes.newSeatNumber = newSeatNumber;
    }

    const passengerChanges: any = {};
    if (newPassengerName !== booking.passengerName) {
      passengerChanges.name = newPassengerName;
    }
    if (newPassengerPhone !== booking.passengerPhone) {
      passengerChanges.phone = newPassengerPhone;
    }
    if (newPassengerEmail !== booking.passengerEmail) {
      passengerChanges.email = newPassengerEmail;
    }

    if (Object.keys(passengerChanges).length > 0) {
      changes.newPassengerDetails = passengerChanges;
    }

    if (Object.keys(changes).length === 0) {
      alert("No changes made");
      return;
    }

    await onModify(changes);
  };

  const hasChanges =
    newTravelDate !== booking.travelDate ||
    (newScheduleId && newScheduleId !== booking.scheduleId) ||
    newSeatNumber !== booking.seatNumber ||
    newPassengerName !== booking.passengerName ||
    newPassengerPhone !== booking.passengerPhone ||
    newPassengerEmail !== booking.passengerEmail;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Modify Booking</CardTitle>
        <CardDescription>
          Make changes to your booking. Modification fees may apply.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Travel Date */}
        <div>
          <Label htmlFor="travelDate">Travel Date</Label>
          <Input
            id="travelDate"
            type="date"
            value={newTravelDate}
            onChange={(e) => setNewTravelDate(e.target.value)}
            min={format(new Date(), "yyyy-MM-dd")}
            className="mt-2"
          />
          {newTravelDate !== booking.travelDate && (
            <p className="text-sm text-muted-foreground mt-1">
              Changing from {format(new Date(booking.travelDate), "MMM dd, yyyy")}
            </p>
          )}
        </div>

        {/* Schedule Selection */}
        {newTravelDate && (
          <div>
            <Label htmlFor="schedule">Departure Time</Label>
            <Select
              id="schedule"
              value={newScheduleId || booking.scheduleId}
              onChange={(e) => setNewScheduleId(e.target.value as Id<"schedules">)}
              className="mt-2"
            >
              {currentSchedule && (
                <option value={currentSchedule._id}>
                  {currentSchedule.departureTime} (Current)
                </option>
              )}
              {availableSchedules.map((schedule) => (
                <option key={schedule._id} value={schedule._id}>
                  {schedule.departureTime} - {schedule.availableSeats} seats available
                </option>
              ))}
            </Select>
          </div>
        )}

        {/* Seat Number */}
        <div>
          <Label htmlFor="seatNumber">Seat Number</Label>
          <Input
            id="seatNumber"
            type="number"
            min="1"
            max={currentSchedule?.totalSeats || 50}
            value={newSeatNumber}
            onChange={(e) => setNewSeatNumber(parseInt(e.target.value) || 1)}
            className="mt-2"
          />
        </div>

        {/* Passenger Details */}
        <div className="border-t pt-4 space-y-4">
          <h3 className="font-semibold">Passenger Details</h3>
          <div>
            <Label htmlFor="passengerName">Full Name</Label>
            <Input
              id="passengerName"
              value={newPassengerName}
              onChange={(e) => setNewPassengerName(e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="passengerPhone">Phone Number</Label>
            <Input
              id="passengerPhone"
              value={newPassengerPhone}
              onChange={(e) => setNewPassengerPhone(e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="passengerEmail">Email</Label>
            <Input
              id="passengerEmail"
              type="email"
              value={newPassengerEmail}
              onChange={(e) => setNewPassengerEmail(e.target.value)}
              className="mt-2"
            />
          </div>
        </div>

        {/* Modification Fee */}
        {modificationFee > 0 && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              <span className="font-semibold">Modification Fee</span>
            </div>
            <p className="text-sm text-muted-foreground">
              A modification fee of KES {modificationFee.toLocaleString()} will be added to your booking.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onCancel} className="flex-1" disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="flex-1"
            disabled={!hasChanges || isLoading}
          >
            {isLoading ? "Saving Changes..." : "Save Changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

