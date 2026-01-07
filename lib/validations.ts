import { z } from "zod";

// Booking validation schemas
export const bookingFormSchema = z.object({
  passengerName: z.string().min(2, "Name must be at least 2 characters"),
  passengerPhone: z.string().regex(/^[0-9+\-\s()]+$/, "Invalid phone number"),
  passengerEmail: z.string().email("Invalid email address"),
  seatNumber: z.number().min(1).max(50),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  specialRequests: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().regex(/^[0-9+\-\s()]+$/, "Invalid phone number").optional().or(z.literal("")),
  luggageType: z.enum(["standard", "extra"]).optional(),
  pickupPoint: z.string().optional(),
  dropOffPoint: z.string().optional(),
  insuranceIncluded: z.boolean().optional(),
});

export const routeFormSchema = z.object({
  origin: z.string().min(2, "Origin is required"),
  destination: z.string().min(2, "Destination is required"),
  distance: z.number().positive("Distance must be positive"),
  duration: z.number().positive("Duration must be positive"),
  fare: z.number().positive("Fare must be positive"),
  stops: z.array(z.string()).optional(),
  amenities: z.array(z.string()).optional(),
});

export const scheduleFormSchema = z.object({
  routeId: z.string().min(1, "Route is required"),
  departureTime: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
  arrivalTime: z.string().regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format"),
  totalSeats: z.number().min(1).max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
});

export type BookingFormData = z.infer<typeof bookingFormSchema>;
export type RouteFormData = z.infer<typeof routeFormSchema>;
export type ScheduleFormData = z.infer<typeof scheduleFormSchema>;

