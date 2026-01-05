"use client";

import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bus, User, UserCheck, UserX } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";
import { cn } from "@/lib/utils";

interface SeatSelectorProps {
  scheduleId: Id<"schedules">;
  vehicleType?: "bus" | "van" | "matatu";
  totalSeats: number;
  onSeatsSelected: (seatNumbers: number[]) => void;
  maxSeats?: number;
  selectedSeats?: number[];
}

// Seat configurations for different vehicle types
const SEAT_CONFIGS = {
  bus: {
    rows: 13,
    seatsPerRow: 4,
    aisleAfter: 2,
    totalSeats: 52,
  },
  van: {
    rows: 8,
    seatsPerRow: 3,
    aisleAfter: 1,
    totalSeats: 24,
  },
  matatu: {
    rows: 5,
    seatsPerRow: 3,
    aisleAfter: 1,
    totalSeats: 15,
  },
};

type SeatStatus = "available" | "occupied" | "selected" | "disabled";

interface Seat {
  number: number;
  status: SeatStatus;
}

export function SeatSelector({
  scheduleId,
  vehicleType = "bus",
  totalSeats,
  onSeatsSelected,
  maxSeats = 10,
  selectedSeats = [],
}: SeatSelectorProps) {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [localSelectedSeats, setLocalSelectedSeats] = useState<number[]>(selectedSeats);
  
  const occupiedSeats = useQuery(api.schedules.getOccupiedSeats, { scheduleId });
  const schedule = useQuery(api.schedules.getById, { scheduleId });
  const vehicle = schedule?.vehicleId 
    ? useQuery(api.vehicles.getById, schedule.vehicleId ? { vehicleId: schedule.vehicleId } : "skip")
    : undefined;

  // Determine vehicle type and seat count
  const actualVehicleType = vehicle?.vehicleType || vehicleType || "bus";
  const config = SEAT_CONFIGS[actualVehicleType] || SEAT_CONFIGS.bus;
  const actualTotalSeats = vehicle?.capacity || schedule?.totalSeats || totalSeats || config.totalSeats;

  useEffect(() => {
    // Initialize seats
    const seatsArray: Seat[] = [];
    for (let i = 1; i <= actualTotalSeats; i++) {
      seatsArray.push({
        number: i,
        status: "available",
      });
    }
    setSeats(seatsArray);
  }, [actualTotalSeats]);

  useEffect(() => {
    // Update seat status based on occupied seats
    if (occupiedSeats) {
      setSeats((prevSeats) =>
        prevSeats.map((seat) => {
          if (occupiedSeats.includes(seat.number)) {
            return { ...seat, status: "occupied" };
          }
          if (localSelectedSeats.includes(seat.number)) {
            return { ...seat, status: "selected" };
          }
          if (seat.number > actualTotalSeats) {
            return { ...seat, status: "disabled" };
          }
          return { ...seat, status: "available" };
        })
      );
    }
  }, [occupiedSeats, localSelectedSeats, actualTotalSeats]);

  useEffect(() => {
    setLocalSelectedSeats(selectedSeats);
  }, [selectedSeats]);

  const handleSeatClick = (seatNumber: number) => {
    const seat = seats.find((s) => s.number === seatNumber);
    if (!seat || seat.status === "occupied" || seat.status === "disabled") {
      return;
    }

    let newSelectedSeats: number[];
    if (seat.status === "selected") {
      newSelectedSeats = localSelectedSeats.filter((n) => n !== seatNumber);
    } else {
      if (localSelectedSeats.length >= maxSeats) {
        return;
      }
      newSelectedSeats = [...localSelectedSeats, seatNumber].sort((a, b) => a - b);
    }

    setLocalSelectedSeats(newSelectedSeats);
    onSeatsSelected(newSelectedSeats);
  };

  const renderSeat = (seat: Seat) => {
    const isSelected = localSelectedSeats.includes(seat.number);
    const isOccupied = seat.status === "occupied";
    const isDisabled = seat.status === "disabled";

    return (
      <button
        key={seat.number}
        onClick={() => handleSeatClick(seat.number)}
        disabled={isOccupied || isDisabled}
        className={cn(
          "w-10 h-10 rounded-md text-xs font-medium transition-all",
          "flex items-center justify-center",
          isSelected && "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2",
          !isSelected && !isOccupied && !isDisabled && "bg-muted hover:bg-muted/80 text-foreground",
          isOccupied && "bg-destructive/50 text-destructive-foreground cursor-not-allowed",
          isDisabled && "bg-muted/30 text-muted-foreground cursor-not-allowed opacity-50"
        )}
        title={
          isOccupied
            ? "Seat occupied"
            : isSelected
            ? "Selected - Click to deselect"
            : "Available - Click to select"
        }
      >
        {isOccupied ? (
          <UserX className="h-4 w-4" />
        ) : isSelected ? (
          <UserCheck className="h-4 w-4" />
        ) : (
          <User className="h-4 w-4" />
        )}
      </button>
    );
  };

  const renderSeatMap = () => {
    const rows = Math.ceil(actualTotalSeats / config.seatsPerRow);
    const seatMap: JSX.Element[] = [];

    for (let row = 0; row < rows; row++) {
      const rowSeats: Seat[] = [];
      for (let col = 0; col < config.seatsPerRow; col++) {
        const seatNumber = row * config.seatsPerRow + col + 1;
        if (seatNumber <= actualTotalSeats) {
          const seat = seats.find((s) => s.number === seatNumber);
          if (seat) {
            rowSeats.push(seat);
          }
        }
      }

      if (rowSeats.length === 0) break;

      seatMap.push(
        <div key={row} className="flex items-center gap-2 mb-2">
          <div className="w-8 text-xs text-muted-foreground font-medium">
            {String.fromCharCode(65 + row)}
          </div>
          <div className="flex gap-1">
            {rowSeats.slice(0, config.aisleAfter).map((seat) => renderSeat(seat))}
          </div>
          <div className="w-4" />
          <div className="flex gap-1">
            {rowSeats.slice(config.aisleAfter).map((seat) => renderSeat(seat))}
          </div>
        </div>
      );
    }

    return seatMap;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bus className="h-5 w-5" />
          Select Your Seats
        </CardTitle>
        <CardDescription>
          {actualVehicleType.charAt(0).toUpperCase() + actualVehicleType.slice(1)} - {actualTotalSeats} seats
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="border rounded-lg p-4 bg-muted/20">
            <div className="text-center mb-4">
              <div className="inline-block px-4 py-2 bg-primary/10 rounded-md text-sm font-medium">
                🚌 Driver
              </div>
            </div>

            <div className="flex flex-col items-center">
              {renderSeatMap()}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                  <User className="h-4 w-4" />
                </div>
                <span className="text-muted-foreground">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center text-primary-foreground">
                  <UserCheck className="h-4 w-4" />
                </div>
                <span className="text-muted-foreground">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-destructive/50 flex items-center justify-center text-destructive-foreground">
                  <UserX className="h-4 w-4" />
                </div>
                <span className="text-muted-foreground">Occupied</span>
              </div>
            </div>
          </div>

          {localSelectedSeats.length > 0 && (
            <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg">
              <div>
                <p className="text-sm font-medium">
                  {localSelectedSeats.length} seat{localSelectedSeats.length > 1 ? "s" : ""} selected
                </p>
                <p className="text-xs text-muted-foreground">
                  Seats: {localSelectedSeats.join(", ")}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setLocalSelectedSeats([]);
                  onSeatsSelected([]);
                }}
              >
                Clear
              </Button>
            </div>
          )}

          <div className="text-xs text-muted-foreground text-center">
            <p>Click on available seats to select. Maximum {maxSeats} seats per booking.</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

