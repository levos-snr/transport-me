"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { routeFormSchema, type RouteFormData } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { X } from "lucide-react";

interface RouteFormProps {
  onSubmit: (data: RouteFormData) => void;
  defaultValues?: Partial<RouteFormData>;
  isLoading?: boolean;
}

export function RouteForm({ onSubmit, defaultValues, isLoading }: RouteFormProps) {
  const [stops, setStops] = useState<string[]>(defaultValues?.stops || []);
  const [amenities, setAmenities] = useState<string[]>(defaultValues?.amenities || []);
  const [stopInput, setStopInput] = useState("");
  const [amenityInput, setAmenityInput] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RouteFormData>({
    resolver: zodResolver(routeFormSchema),
    defaultValues,
  });

  const addStop = () => {
    if (stopInput.trim()) {
      setStops([...stops, stopInput.trim()]);
      setStopInput("");
    }
  };

  const removeStop = (index: number) => {
    setStops(stops.filter((_, i) => i !== index));
  };

  const addAmenity = () => {
    if (amenityInput.trim()) {
      setAmenities([...amenities, amenityInput.trim()]);
      setAmenityInput("");
    }
  };

  const removeAmenity = (index: number) => {
    setAmenities(amenities.filter((_, i) => i !== index));
  };

  const onSubmitForm = (data: RouteFormData) => {
    onSubmit({
      ...data,
      stops,
      amenities,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Route Information</CardTitle>
        <CardDescription>
          Enter route details including origin, destination, and pricing
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Origin</label>
              <Input
                {...register("origin")}
                placeholder="Nairobi"
                className={errors.origin ? "border-red-500" : ""}
              />
              {errors.origin && (
                <p className="text-sm text-red-500 mt-1">{errors.origin.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Destination</label>
              <Input
                {...register("destination")}
                placeholder="Mombasa"
                className={errors.destination ? "border-red-500" : ""}
              />
              {errors.destination && (
                <p className="text-sm text-red-500 mt-1">{errors.destination.message}</p>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Distance (km)</label>
              <Input
                {...register("distance", { valueAsNumber: true })}
                type="number"
                placeholder="500"
                className={errors.distance ? "border-red-500" : ""}
              />
              {errors.distance && (
                <p className="text-sm text-red-500 mt-1">{errors.distance.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
              <Input
                {...register("duration", { valueAsNumber: true })}
                type="number"
                placeholder="480"
                className={errors.duration ? "border-red-500" : ""}
              />
              {errors.duration && (
                <p className="text-sm text-red-500 mt-1">{errors.duration.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Fare (KES)</label>
              <Input
                {...register("fare", { valueAsNumber: true })}
                type="number"
                placeholder="1500"
                className={errors.fare ? "border-red-500" : ""}
              />
              {errors.fare && (
                <p className="text-sm text-red-500 mt-1">{errors.fare.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Stops</label>
            <div className="flex gap-2 mb-2">
              <Input
                value={stopInput}
                onChange={(e) => setStopInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addStop())}
                placeholder="Add stop location"
              />
              <Button type="button" onClick={addStop} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {stops.map((stop, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center gap-2"
                >
                  {stop}
                  <button
                    type="button"
                    onClick={() => removeStop(index)}
                    className="hover:text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Amenities</label>
            <div className="flex gap-2 mb-2">
              <Input
                value={amenityInput}
                onChange={(e) => setAmenityInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addAmenity())}
                placeholder="Add amenity (e.g., AC, WiFi)"
              />
              <Button type="button" onClick={addAmenity} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {amenities.map((amenity, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm flex items-center gap-2"
                >
                  {amenity}
                  <button
                    type="button"
                    onClick={() => removeAmenity(index)}
                    className="hover:text-red-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Route"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

