"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { scheduleFormSchema } from "@/lib/validations";
import { getFormErrors, formDataToObject } from "@/lib/form-utils";
import { z } from "zod";
import type { Id } from "@/convex/_generated/dataModel";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

export async function createScheduleAction(formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false,
      errors: { _form: "Unauthorized" },
    };
  }

  const rawData = formDataToObject(formData);
  
  const data = {
    routeId: rawData.routeId as string,
    departureTime: rawData.departureTime as string,
    arrivalTime: rawData.arrivalTime as string,
    totalSeats: typeof rawData.totalSeats === "string" ? parseInt(rawData.totalSeats) : rawData.totalSeats,
    date: rawData.date as string,
    vehicleId: rawData.vehicleId ? (rawData.vehicleId as string) : undefined,
    driverId: rawData.driverId ? (rawData.driverId as string) : undefined,
  };

  const errors = getFormErrors(formData, scheduleFormSchema);
  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  try {
    const validated = scheduleFormSchema.parse(data);
    
    // Call Convex mutation to create schedule
    await convexClient.mutation(api.schedules.create, {
      routeId: validated.routeId as Id<"routes">,
      departureTime: validated.departureTime,
      arrivalTime: validated.arrivalTime,
      totalSeats: validated.totalSeats,
      date: validated.date,
      vehicleId: data.vehicleId ? (data.vehicleId as Id<"vehicles">) : undefined,
      driverId: data.driverId || undefined,
    });
    
    revalidatePath("/staff/schedules");
    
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
      errors: { _form: error instanceof Error ? error.message : "An error occurred while creating the schedule" },
    };
  }
}

export async function updateScheduleAction(scheduleId: string, formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false,
      errors: { _form: "Unauthorized" },
    };
  }

  const rawData = formDataToObject(formData);
  
  const data = {
    routeId: rawData.routeId as string,
    departureTime: rawData.departureTime as string,
    arrivalTime: rawData.arrivalTime as string,
    totalSeats: typeof rawData.totalSeats === "string" ? parseInt(rawData.totalSeats) : rawData.totalSeats,
    date: rawData.date as string,
    vehicleId: rawData.vehicleId ? (rawData.vehicleId as string) : undefined,
    driverId: rawData.driverId ? (rawData.driverId as string) : undefined,
  };

  const errors = getFormErrors(formData, scheduleFormSchema);
  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  try {
    const validated = scheduleFormSchema.parse(data);
    
    // Call Convex mutation to update schedule
    await convexClient.mutation(api.schedules.update, {
      scheduleId: scheduleId as Id<"schedules">,
      routeId: validated.routeId as Id<"routes">,
      departureTime: validated.departureTime,
      arrivalTime: validated.arrivalTime,
      totalSeats: validated.totalSeats,
      date: validated.date,
      vehicleId: data.vehicleId ? (data.vehicleId as Id<"vehicles">) : undefined,
      driverId: data.driverId || undefined,
    });
    
    revalidatePath("/staff/schedules");
    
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
      errors: { _form: error instanceof Error ? error.message : "An error occurred while updating the schedule" },
    };
  }
}

