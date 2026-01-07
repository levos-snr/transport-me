"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { bookingFormSchema, type BookingFormData } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Phone, Mail, AlertCircle, MessageSquare, Package, MapPin, Shield } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface BookingFormProps {
  onSubmit: (data: BookingFormData) => void;
  defaultValues?: Partial<BookingFormData>;
  isLoading?: boolean;
  route?: {
    pickupPoints?: string[];
    dropOffPoints?: string[];
  };
}

export function BookingForm({ onSubmit, defaultValues, isLoading, route }: BookingFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues,
  });

  // Watch the insurance field to get its current value
  const insuranceIncluded = watch("insuranceIncluded");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Passenger Details</CardTitle>
        <CardDescription>
          Please provide your contact information for booking confirmation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              <User className="h-4 w-4 inline mr-2" />
              Full Name
            </label>
            <Input
              {...register("passengerName")}
              placeholder="John Doe"
              className={errors.passengerName ? "border-destructive" : ""}
            />
            {errors.passengerName && (
              <p className="text-sm text-destructive mt-1">
                {errors.passengerName.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <Phone className="h-4 w-4 inline mr-2" />
              Phone Number
            </label>
            <Input
              {...register("passengerPhone")}
              placeholder="+254 712 345 678"
              className={errors.passengerPhone ? "border-red-500" : ""}
            />
            {errors.passengerPhone && (
              <p className="text-sm text-red-500 mt-1">
                {errors.passengerPhone.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <Mail className="h-4 w-4 inline mr-2" />
              Email Address
            </label>
            <Input
              {...register("passengerEmail")}
              type="email"
              placeholder="john@example.com"
              className={errors.passengerEmail ? "border-red-500" : ""}
            />
            {errors.passengerEmail && (
              <p className="text-sm text-red-500 mt-1">
                {errors.passengerEmail.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <MessageSquare className="h-4 w-4 inline mr-2" />
              Special Requests (Optional)
            </label>
            <Textarea
              {...register("specialRequests")}
              placeholder="Any special requirements or requests..."
              rows={3}
              className={errors.specialRequests ? "border-red-500" : ""}
            />
            {errors.specialRequests && (
              <p className="text-sm text-red-500 mt-1">
                {errors.specialRequests.message}
              </p>
            )}
          </div>

          {/* Luggage Type */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <Package className="h-4 w-4 inline mr-2" />
              Luggage Type
            </label>
            <Select
              onValueChange={(value) => setValue("luggageType", value as "standard" | "extra")}
              defaultValue={defaultValues?.luggageType}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select luggage type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard (Included)</SelectItem>
                <SelectItem value="extra">Extra Luggage (+KES 200)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Pickup Point */}
          {route?.pickupPoints && route.pickupPoints.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">
                <MapPin className="h-4 w-4 inline mr-2" />
                Pickup Point
              </label>
              <Select
                onValueChange={(value) => setValue("pickupPoint", value)}
                defaultValue={defaultValues?.pickupPoint}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select pickup point" />
                </SelectTrigger>
                <SelectContent>
                  {route.pickupPoints.map((point) => (
                    <SelectItem key={point} value={point}>
                      {point}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Drop-off Point */}
          {route?.dropOffPoints && route.dropOffPoints.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-2">
                <MapPin className="h-4 w-4 inline mr-2" />
                Drop-off Point
              </label>
              <Select
                onValueChange={(value) => setValue("dropOffPoint", value)}
                defaultValue={defaultValues?.dropOffPoint}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select drop-off point" />
                </SelectTrigger>
                <SelectContent>
                  {route.dropOffPoints.map((point) => (
                    <SelectItem key={point} value={point}>
                      {point}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Travel Insurance */}
          <div className="flex items-center space-x-2 p-4 border rounded-lg">
            <Checkbox
              id="insurance"
              checked={insuranceIncluded}
              onCheckedChange={(checked) => setValue("insuranceIncluded", !!checked)}
            />
            <Label htmlFor="insurance" className="flex-1 cursor-pointer">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>Add Travel Insurance (+KES 500)</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Coverage for trip cancellation, medical emergencies, and baggage loss
              </p>
            </Label>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold mb-3">Emergency Contact (Optional)</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  <User className="h-4 w-4 inline mr-2" />
                  Emergency Contact Name
                </label>
                <Input
                  {...register("emergencyContactName")}
                  placeholder="Contact person name"
                  className={errors.emergencyContactName ? "border-red-500" : ""}
                />
                {errors.emergencyContactName && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.emergencyContactName.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  <AlertCircle className="h-4 w-4 inline mr-2" />
                  Emergency Contact Phone
                </label>
                <Input
                  {...register("emergencyContactPhone")}
                  placeholder="+254 712 345 678"
                  className={errors.emergencyContactPhone ? "border-red-500" : ""}
                />
                {errors.emergencyContactPhone && (
                  <p className="text-sm text-red-500 mt-1">
                    {errors.emergencyContactPhone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? "Processing..." : "Continue to Payment"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
