"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { routeFormSchema } from "@/lib/validations";
import { getFormErrors, formDataToObject } from "@/lib/form-utils";
import { z } from "zod";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

export async function createRouteAction(formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false,
      errors: { _form: "Unauthorized" },
    };
  }

  const rawData = formDataToObject(formData);
  
  // Convert stops and amenities arrays
  const stops = rawData.stops ? (Array.isArray(rawData.stops) ? rawData.stops : [rawData.stops]) : [];
  const amenities = rawData.amenities ? (Array.isArray(rawData.amenities) ? rawData.amenities : [rawData.amenities]) : [];
  
  const data = {
    origin: rawData.origin as string,
    destination: rawData.destination as string,
    distance: typeof rawData.distance === "string" ? parseFloat(rawData.distance) : rawData.distance,
    duration: typeof rawData.duration === "string" ? parseFloat(rawData.duration) : rawData.duration,
    fare: typeof rawData.fare === "string" ? parseFloat(rawData.fare) : rawData.fare,
    stops: stops.filter((s: any) => s && s.trim()),
    amenities: amenities.filter((a: any) => a && a.trim()),
  };

  const errors = getFormErrors(formData, routeFormSchema);
  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  try {
    const validated = routeFormSchema.parse(data);
    
    // Call Convex mutation to create route
    await convexClient.mutation(api.routes.create, validated);
    
    revalidatePath("/staff/routes");
    revalidatePath("/routes");
    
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
      errors: { _form: error instanceof Error ? error.message : "An error occurred while creating the route" },
    };
  }
}

export async function updateRouteAction(routeId: string, formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false,
      errors: { _form: "Unauthorized" },
    };
  }

  const rawData = formDataToObject(formData);
  
  const stops = rawData.stops ? (Array.isArray(rawData.stops) ? rawData.stops : [rawData.stops]) : [];
  const amenities = rawData.amenities ? (Array.isArray(rawData.amenities) ? rawData.amenities : [rawData.amenities]) : [];
  
  const data = {
    origin: rawData.origin as string,
    destination: rawData.destination as string,
    distance: typeof rawData.distance === "string" ? parseFloat(rawData.distance) : rawData.distance,
    duration: typeof rawData.duration === "string" ? parseFloat(rawData.duration) : rawData.duration,
    fare: typeof rawData.fare === "string" ? parseFloat(rawData.fare) : rawData.fare,
    stops: stops.filter((s: any) => s && s.trim()),
    amenities: amenities.filter((a: any) => a && a.trim()),
  };

  const errors = getFormErrors(formData, routeFormSchema);
  if (Object.keys(errors).length > 0) {
    return {
      success: false,
      errors,
    };
  }

  try {
    const validated = routeFormSchema.parse(data);
    
    // Call Convex mutation to update route
    await convexClient.mutation(api.routes.update, {
      routeId: routeId as any,
      ...validated,
    });
    
    revalidatePath("/staff/routes");
    revalidatePath("/routes");
    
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
      errors: { _form: error instanceof Error ? error.message : "An error occurred while updating the route" },
    };
  }
}

