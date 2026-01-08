"use client";

import { Form, FormInputField, FormSubmitButton } from "@/components/forms/NextForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useActionState, useEffect } from "react";
import { X, Plus } from "lucide-react";
import { createRouteAction, updateRouteAction } from "@/app/actions/routes";
import { routeFormSchema, type RouteFormData } from "@/lib/validations";

interface RouteFormNextProps {
  onSubmit?: (data: RouteFormData) => void;
  defaultValues?: Partial<RouteFormData>;
  isLoading?: boolean;
  routeId?: string; // If provided, updates existing route
}

export function RouteFormNext({ onSubmit, defaultValues, isLoading, routeId }: RouteFormNextProps) {
  const [stops, setStops] = useState<string[]>(defaultValues?.stops || []);
  const [amenities, setAmenities] = useState<string[]>(defaultValues?.amenities || []);
  const [stopInput, setStopInput] = useState("");
  const [amenityInput, setAmenityInput] = useState("");
  
  const action = routeId 
    ? (fd: FormData) => updateRouteAction(routeId, fd)
    : createRouteAction;
    
  const [state, formAction] = useActionState(action, null);

  useEffect(() => {
    if (state?.success && onSubmit) {
      onSubmit(state.data);
    }
  }, [state, onSubmit]);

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

  return (
    <Card>
      <CardHeader>
        <CardTitle>Route Information</CardTitle>
        <CardDescription>
          Enter route details including origin, destination, and pricing
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form action={formAction} className="space-y-4">
          {state?.errors?._form && (
            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              {state.errors._form}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInputField
              name="origin"
              label="Origin"
              type="text"
              required
              placeholder="Nairobi"
              defaultValue={defaultValues?.origin}
              error={state?.errors?.origin}
            />

            <FormInputField
              name="destination"
              label="Destination"
              type="text"
              required
              placeholder="Mombasa"
              defaultValue={defaultValues?.destination}
              error={state?.errors?.destination}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormInputField
              name="distance"
              label="Distance (km)"
              type="number"
              required
              placeholder="500"
              defaultValue={defaultValues?.distance?.toString()}
              error={state?.errors?.distance}
            />

            <FormInputField
              name="duration"
              label="Duration (minutes)"
              type="number"
              required
              placeholder="480"
              defaultValue={defaultValues?.duration?.toString()}
              error={state?.errors?.duration}
            />

            <FormInputField
              name="fare"
              label="Fare (KES)"
              type="number"
              required
              placeholder="1500"
              defaultValue={defaultValues?.fare?.toString()}
              error={state?.errors?.fare}
            />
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
              <Button type="button" onClick={addStop} variant="outline" size="icon" className="min-h-[44px] min-w-[44px]">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {stops.map((stop, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm flex items-center gap-2"
                >
                  {stop}
                  <button
                    type="button"
                    onClick={() => removeStop(index)}
                    className="hover:text-red-600 min-h-[20px] min-w-[20px] flex items-center justify-center"
                    aria-label={`Remove ${stop}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            {/* Hidden inputs for stops array */}
            {stops.map((stop, index) => (
              <input key={index} type="hidden" name={`stops[${index}]`} value={stop} />
            ))}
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
              <Button type="button" onClick={addAmenity} variant="outline" size="icon" className="min-h-[44px] min-w-[44px]">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {amenities.map((amenity, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm flex items-center gap-2"
                >
                  {amenity}
                  <button
                    type="button"
                    onClick={() => removeAmenity(index)}
                    className="hover:text-red-600 min-h-[20px] min-w-[20px] flex items-center justify-center"
                    aria-label={`Remove ${amenity}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            {/* Hidden inputs for amenities array */}
            {amenities.map((amenity, index) => (
              <input key={index} type="hidden" name={`amenities[${index}]`} value={amenity} />
            ))}
          </div>

          <FormSubmitButton className="w-full min-h-[44px] sm:min-h-[48px]" disabled={isLoading}>
            {routeId ? "Update Route" : "Create Route"}
          </FormSubmitButton>
        </Form>
      </CardContent>
    </Card>
  );
}

