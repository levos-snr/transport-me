"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { z } from "zod";
import { bookingFormSchema } from "@/lib/validations";
import { getFormErrors, formDataToObject } from "@/lib/form-utils";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

export async function createBookingAction(formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false,
      errors: { _form: "Unauthorized" },
    };
  }

  // Convert FormData to object
  const rawData = formDataToObject(formData);
  
  // Convert types properly
  const data = {
    passengerName: rawData.passengerName as string,
    passengerPhone: rawData.passengerPhone as string,
    passengerEmail: rawData.passengerEmail as string,
    travelDate: rawData.travelDate as string,
    seatNumber: typeof rawData.seatNumber === "string" ? parseInt(rawData.seatNumber) : (rawData.seatNumber || 1),
    specialRequests: rawData.specialRequests as string | undefined,
    emergencyContactName: rawData.emergencyContactName as string | undefined,
    emergencyContactPhone: rawData.emergencyContactPhone as string | undefined,
    luggageType: rawData.luggageType as "standard" | "extra" | undefined,
    pickupPoint: rawData.pickupPoint as string | undefined,
    dropOffPoint: rawData.dropOffPoint as string | undefined,
    insuranceIncluded: rawData.insuranceIncluded === "on" || rawData.insuranceIncluded === true,
  };

  // Validate form data with Zod
  const errors = getFormErrors(formData, bookingFormSchema);
  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  // Validate with Zod (double check)
  try {
    const validated = bookingFormSchema.parse(data);
    
    // Here you would call Convex mutation to create the booking
    // const bookingId = await convexClient.mutation(api.bookings.create, { ... });
    
    revalidatePath("/dashboard/bookings");
    
    return {
      success: true,
      data: validated,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const zodErrors: Record<string, string> = {};
      error.errors.forEach((err) => {
        const path = err.path.join(".");
        zodErrors[path] = err.message;
      });
      return {
        success: false,
        errors: zodErrors,
      };
    }
    return {
      success: false,
      errors: { _form: error instanceof Error ? error.message : "An error occurred while creating the booking" },
    };
  }
}

