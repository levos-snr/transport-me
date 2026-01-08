"use client";

import { Form, FormInputField, FormTextareaField, FormSelectField, FormCheckboxField, FormSubmitButton } from "@/components/forms/NextForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Phone, Mail, AlertCircle, MessageSquare, Package, MapPin, Shield } from "lucide-react";
import { bookingFormSchema, type BookingFormData } from "@/lib/validations";
import { useActionState, useEffect } from "react";
import { createBookingAction } from "@/app/actions/bookings";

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
  const [state, formAction] = useActionState(createBookingAction, null);

  useEffect(() => {
    if (state?.success && onSubmit) {
      onSubmit(state.data);
    }
  }, [state, onSubmit]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Passenger Details</CardTitle>
        <CardDescription>
          Please provide your contact information for booking confirmation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form action={formAction} className="space-y-4">
          {state?.errors?._form && (
            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              {state.errors._form}
            </div>
          )}
          <FormInputField
            name="passengerName"
            label="Full Name"
            type="text"
            required
            icon={<User className="h-4 w-4" />}
            placeholder="John Doe"
            defaultValue={defaultValues?.passengerName}
            error={state?.errors?.passengerName}
          />

          <FormInputField
            name="passengerPhone"
            label="Phone Number"
            type="tel"
            required
            icon={<Phone className="h-4 w-4" />}
            placeholder="+254 712 345 678"
            defaultValue={defaultValues?.passengerPhone}
            error={state?.errors?.passengerPhone}
          />

          <FormInputField
            name="passengerEmail"
            label="Email Address"
            type="email"
            required
            icon={<Mail className="h-4 w-4" />}
            placeholder="john@example.com"
            defaultValue={defaultValues?.passengerEmail}
            error={state?.errors?.passengerEmail}
          />

          <FormTextareaField
            name="specialRequests"
            label="Special Requests (Optional)"
            icon={<MessageSquare className="h-4 w-4" />}
            placeholder="Any special requirements or requests..."
            rows={3}
            defaultValue={defaultValues?.specialRequests}
            error={state?.errors?.specialRequests}
          />

          <FormSelectField
            name="luggageType"
            label="Luggage Type"
            icon={<Package className="h-4 w-4" />}
            placeholder="Select luggage type"
            options={[
              { value: "standard", label: "Standard (Included)" },
              { value: "extra", label: "Extra Luggage (+KES 200)" },
            ]}
            defaultValue={defaultValues?.luggageType}
            error={state?.errors?.luggageType}
          />

          {route?.pickupPoints && route.pickupPoints.length > 0 && (
            <FormSelectField
              name="pickupPoint"
              label="Pickup Point"
              icon={<MapPin className="h-4 w-4" />}
              placeholder="Select pickup point"
              options={route.pickupPoints.map((point) => ({ value: point, label: point }))}
              defaultValue={defaultValues?.pickupPoint}
              error={state?.errors?.pickupPoint}
            />
          )}

          {route?.dropOffPoints && route.dropOffPoints.length > 0 && (
            <FormSelectField
              name="dropOffPoint"
              label="Drop-off Point"
              icon={<MapPin className="h-4 w-4" />}
              placeholder="Select drop-off point"
              options={route.dropOffPoints.map((point) => ({ value: point, label: point }))}
              defaultValue={defaultValues?.dropOffPoint}
              error={state?.errors?.dropOffPoint}
            />
          )}

          <FormCheckboxField
            name="insuranceIncluded"
            label="Add Travel Insurance (+KES 500)"
            description="Coverage for trip cancellation, medical emergencies, and baggage loss"
            defaultValue={defaultValues?.insuranceIncluded}
            error={state?.errors?.insuranceIncluded}
          />

          <div className="border-t pt-4">
            <h3 className="text-sm font-semibold mb-3">Emergency Contact (Optional)</h3>
            <div className="space-y-4">
              <FormInputField
                name="emergencyContactName"
                label="Emergency Contact Name"
                type="text"
                icon={<User className="h-4 w-4" />}
                placeholder="Contact person name"
                defaultValue={defaultValues?.emergencyContactName}
                error={state?.errors?.emergencyContactName}
              />
              <FormInputField
                name="emergencyContactPhone"
                label="Emergency Contact Phone"
                type="tel"
                icon={<AlertCircle className="h-4 w-4" />}
                placeholder="+254 712 345 678"
                defaultValue={defaultValues?.emergencyContactPhone}
                error={state?.errors?.emergencyContactPhone}
              />
            </div>
          </div>

          {/* Hidden fields for required data */}
          {defaultValues?.travelDate && (
            <input type="hidden" name="travelDate" value={defaultValues.travelDate} />
          )}
          {defaultValues?.seatNumber && (
            <input type="hidden" name="seatNumber" value={defaultValues.seatNumber} />
          )}

          <FormSubmitButton className="w-full min-h-[44px] sm:min-h-[48px]" disabled={isLoading}>
            Continue to Payment
          </FormSubmitButton>
        </Form>
      </CardContent>
    </Card>
  );
}
