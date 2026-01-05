"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Clock, Calendar, Bus, User } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface ScheduleFormProps {
  onSubmit: (data: {
    routeId: Id<"routes">;
    departureTime: string;
    arrivalTime: string;
    totalSeats: number;
    date: string;
    vehicleId?: Id<"vehicles"> | null;
    driverId?: string | null;
  }) => Promise<void>;
  onCancel: () => void;
  defaultValues?: {
    _id?: Id<"schedules">;
    routeId?: Id<"routes">;
    departureTime?: string;
    arrivalTime?: string;
    totalSeats?: number;
    date?: string;
    vehicleId?: Id<"vehicles"> | null;
    driverId?: string | null;
  };
  routes?: Array<{ _id: Id<"routes">; origin: string; destination: string }>;
  vehicles?: Array<{ _id: Id<"vehicles">; registrationNumber: string; capacity: number; vehicleType: string; status: string }>;
  isLoading?: boolean;
}

export function ScheduleForm({
  onSubmit,
  onCancel,
  defaultValues,
  routes = [],
  vehicles = [],
  isLoading = false,
}: ScheduleFormProps) {
  const [formData, setFormData] = useState({
    routeId: defaultValues?.routeId || ("" as Id<"routes"> | ""),
    departureTime: defaultValues?.departureTime || "",
    arrivalTime: defaultValues?.arrivalTime || "",
    totalSeats: defaultValues?.totalSeats?.toString() || "",
    date: defaultValues?.date || "",
    vehicleId: defaultValues?.vehicleId || "",
    driverId: defaultValues?.driverId || "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedVehicle = vehicles.find((v) => v._id === formData.vehicleId);
  const availableVehicles = vehicles.filter((v) => v.status === "active");

  useEffect(() => {
    // Auto-set totalSeats when vehicle is selected
    if (selectedVehicle && !defaultValues?._id) {
      setFormData((prev) => ({
        ...prev,
        totalSeats: selectedVehicle.capacity.toString(),
      }));
    }
  }, [selectedVehicle, defaultValues]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.routeId) {
      newErrors.routeId = "Route is required";
    }
    if (!formData.departureTime) {
      newErrors.departureTime = "Departure time is required";
    }
    if (!formData.arrivalTime) {
      newErrors.arrivalTime = "Arrival time is required";
    }
    if (!formData.totalSeats || parseInt(formData.totalSeats) < 1) {
      newErrors.totalSeats = "Total seats must be at least 1";
    }
    if (!formData.date) {
      newErrors.date = "Date is required";
    }
    if (formData.vehicleId && selectedVehicle) {
      const seats = parseInt(formData.totalSeats);
      if (seats !== selectedVehicle.capacity) {
        newErrors.totalSeats = `Seats must match vehicle capacity (${selectedVehicle.capacity})`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    await onSubmit({
      routeId: formData.routeId as Id<"routes">,
      departureTime: formData.departureTime,
      arrivalTime: formData.arrivalTime,
      totalSeats: parseInt(formData.totalSeats),
      date: formData.date,
      vehicleId: formData.vehicleId ? (formData.vehicleId as Id<"vehicles">) : null,
      driverId: formData.driverId || null,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{defaultValues?._id ? "Edit Schedule" : "Create Schedule"}</CardTitle>
        <CardDescription>
          {defaultValues?._id ? "Update schedule details" : "Add a new schedule for a route"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Route *
            </label>
            <Select
              value={formData.routeId}
              onChange={(e) => setFormData({ ...formData, routeId: e.target.value as Id<"routes"> })}
              required
            >
              <option value="">Select a route</option>
              {routes.map((route) => (
                <option key={route._id} value={route._id}>
                  {route.origin} → {route.destination}
                </option>
              ))}
            </Select>
            {errors.routeId && <p className="text-sm text-destructive mt-1">{errors.routeId}</p>}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                <Clock className="h-4 w-4 inline mr-1" />
                Departure Time *
              </label>
              <Input
                type="time"
                value={formData.departureTime}
                onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                required
              />
              {errors.departureTime && <p className="text-sm text-destructive mt-1">{errors.departureTime}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                <Clock className="h-4 w-4 inline mr-1" />
                Arrival Time *
              </label>
              <Input
                type="time"
                value={formData.arrivalTime}
                onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
                required
              />
              {errors.arrivalTime && <p className="text-sm text-destructive mt-1">{errors.arrivalTime}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Date *
            </label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              min={new Date().toISOString().split("T")[0]}
              required
            />
            {errors.date && <p className="text-sm text-destructive mt-1">{errors.date}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <Bus className="h-4 w-4 inline mr-1" />
              Vehicle (Optional)
            </label>
            <Select
              value={formData.vehicleId}
              onChange={(e) => {
                const vehicleId = e.target.value || "";
                setFormData({ ...formData, vehicleId });
                if (vehicleId) {
                  const vehicle = vehicles.find((v) => v._id === vehicleId);
                  if (vehicle) {
                    setFormData((prev) => ({
                      ...prev,
                      vehicleId,
                      totalSeats: vehicle.capacity.toString(),
                    }));
                  }
                }
              }}
            >
              <option value="">No vehicle assigned</option>
              {availableVehicles.map((vehicle) => (
                <option key={vehicle._id} value={vehicle._id}>
                  {vehicle.registrationNumber} - {vehicle.vehicleType} ({vehicle.capacity} seats)
                </option>
              ))}
            </Select>
            {selectedVehicle && (
              <p className="text-xs text-muted-foreground mt-1">
                Vehicle capacity: {selectedVehicle.capacity} seats
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <User className="h-4 w-4 inline mr-1" />
              Driver ID (Optional)
            </label>
            <Input
              type="text"
              value={formData.driverId}
              onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
              placeholder="Enter driver ID or name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Total Seats *
            </label>
            <Input
              type="number"
              min="1"
              value={formData.totalSeats}
              onChange={(e) => setFormData({ ...formData, totalSeats: e.target.value })}
              disabled={!!selectedVehicle}
              required
            />
            {selectedVehicle && (
              <p className="text-xs text-muted-foreground mt-1">
                Seats automatically set to vehicle capacity
              </p>
            )}
            {errors.totalSeats && <p className="text-sm text-destructive mt-1">{errors.totalSeats}</p>}
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : defaultValues?._id ? "Update Schedule" : "Create Schedule"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

