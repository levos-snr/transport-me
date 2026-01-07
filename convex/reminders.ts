import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";
import { api } from "./_generated/api";

// Get bookings that need reminders
export const getBookingsForReminder = internalQuery({
  args: { hoursBefore: v.number() },
  handler: async (ctx, args) => {
    const now = Date.now();
    const targetTime = now + (args.hoursBefore * 60 * 60 * 1000);
    
    // Get all confirmed bookings
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_status", (q) => q.eq("status", "confirmed"))
      .filter((q) => q.eq(q.field("paymentStatus"), "paid"))
      .collect();

    const bookingsNeedingReminder = [];

    for (const booking of bookings) {
      const schedule = await ctx.db.get(booking.scheduleId);
      if (!schedule) continue;

      const departureDateTime = new Date(`${booking.travelDate}T${schedule.departureTime}`);
      const hoursUntilDeparture = (departureDateTime.getTime() - now) / (1000 * 60 * 60);

      // Check if reminder should be sent (within 1 hour of target time)
      if (
        Math.abs(hoursUntilDeparture - args.hoursBefore) <= 1 &&
        hoursUntilDeparture > 0
      ) {
        bookingsNeedingReminder.push({
          booking,
          schedule,
          hoursUntilDeparture,
        });
      }
    }

    return bookingsNeedingReminder;
  },
});

// Send reminder for a booking
export const sendReminder = internalMutation({
  args: {
    bookingId: v.id("bookings"),
    hoursBefore: v.number(),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) return;

    const route = await ctx.db.get(booking.routeId);
    const schedule = await ctx.db.get(booking.scheduleId);
    if (!route || !schedule) return;

    // Create a notification record for the reminder
    // Note: Email/SMS sending should be done via HTTP action or scheduled function
    // that can call external APIs (SendGrid, Twilio)
    await ctx.runMutation(api.notifications.create, {
      userId: booking.userId,
      type: "reminder",
      title: args.hoursBefore === 0.5 
        ? "Last Call - Boarding Soon" 
        : args.hoursBefore === 3 
        ? "Final Reminder - Trip Starting Soon"
        : "Trip Reminder",
      message: `Reminder: Your trip is ${args.hoursBefore === 0.5 ? "in 30 minutes" : args.hoursBefore === 3 ? "in 3 hours" : "tomorrow"}. Booking Code: ${booking.bookingCode}`,
      relatedEntityType: "booking",
      relatedEntityId: booking._id,
    });

    return { success: true };
  },
});

// Helper to get Convex client (placeholder)
export const getConvexClient = internalQuery({
  args: {},
  handler: async () => {
    // This is a placeholder - in real implementation, you'd return a client
    return null;
  },
});

