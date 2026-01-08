"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { z } from "zod";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

const profileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
});

export async function updateProfileAction(formData: FormData) {
  const { userId } = await auth();
  
  if (!userId) {
    return {
      success: false,
      errors: { _form: "Unauthorized" },
    };
  }

  const data = {
    fullName: formData.get("fullName") as string,
    email: formData.get("email") as string,
    phone: (formData.get("phone") as string) || undefined,
  };

  try {
    const validated = profileSchema.parse(data);
    
    // Update profile via Convex
    await convexClient.mutation(api.users.updateProfile, {
      clerkUserId: userId,
      fullName: validated.fullName,
      email: validated.email,
      phone: validated.phone,
    });
    
    revalidatePath("/dashboard/profile");
    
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
      errors: { _form: error instanceof Error ? error.message : "An error occurred while updating profile" },
    };
  }
}

