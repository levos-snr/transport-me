import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// ── Helpers ───────────────────────────────────────────────────

function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "TM-";
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// ── Queries ───────────────────────────────────────────────────

/** Get bookings for the current user */
export const getMyBookings = query({
  args: {
    status: v.optional(v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("completed"),
      v.literal("refunded"),
    )),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .collect();

    if (args.status) {
      return bookings.filter((b) => b.status === args.status);
    }
    return bookings.sort((a, b) => b.createdAt - a.createdAt);
  },
});

/** Get a single booking by ID */
export const getBooking = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) return null;

    // Only the owner or an admin can view a booking
    if (booking.userId !== identity.subject) {
      const profile = await ctx.db
        .query("userProfiles")
        .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
        .first();
      if (!profile || profile.accountType !== "admin") {
        throw new Error("Forbidden");
      }
    }

    return booking;
  },
});

/** Get all bookings – admin only */
export const getAllBookings = query({
  args: {
    status: v.optional(v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("completed"),
      v.literal("refunded"),
    )),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!profile || profile.accountType !== "admin") {
      throw new Error("Forbidden");
    }

    let bookings = await ctx.db.query("bookings").collect();

    if (args.status) {
      bookings = bookings.filter((b) => b.status === args.status);
    }

    bookings.sort((a, b) => b.createdAt - a.createdAt);

    if (args.limit) {
      return bookings.slice(0, args.limit);
    }

    return bookings;
  },
});

// ── Mutations ─────────────────────────────────────────────────

/** Create a new booking */
export const createBooking = mutation({
  args: {
    scheduleId: v.id("schedules"),
    passengers: v.array(v.object({
      name: v.string(),
      idNumber: v.optional(v.string()),
      seatNumber: v.optional(v.string()),
    })),
    promoCode: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // FIX: use identity.subject (the Better Auth user ID string) consistently.
    // authComponent.getAuthUser returns a user doc whose ._id is a Convex Doc ID,
    // but the bookings table stores userId as a plain string (identity.subject).
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const userId = identity.subject;

    // Validate schedule exists and has availability
    const schedule = await ctx.db.get(args.scheduleId);
    if (!schedule) throw new Error("Schedule not found");
    if (schedule.status === "cancelled") throw new Error("This schedule has been cancelled");
    if (schedule.availableSeats < args.passengers.length) {
      throw new Error(`Only ${schedule.availableSeats} seat(s) available`);
    }

    // Get route for pricing
    const route = await ctx.db.get(schedule.routeId);
    if (!route) throw new Error("Route not found");

    let totalAmount = route.basePrice * args.passengers.length;
    let discountAmount = 0;

    // Apply promo code if provided
    if (args.promoCode) {
      const promo = await ctx.db
        .query("promoCodes")
        .withIndex("by_code", (q) => q.eq("code", args.promoCode!.toUpperCase()))
        .first();

      if (!promo || !promo.isActive) {
        throw new Error("Invalid or expired promo code");
      }
      if (promo.expiresAt && promo.expiresAt < Date.now()) {
        throw new Error("This promo code has expired");
      }
      if (promo.maxUses && promo.usedCount >= promo.maxUses) {
        throw new Error("This promo code has reached its usage limit");
      }

      if (promo.discountType === "percentage") {
        discountAmount = Math.round((totalAmount * promo.discountValue) / 100);
      } else {
        discountAmount = promo.discountValue;
      }
      totalAmount = Math.max(0, totalAmount - discountAmount);

      await ctx.db.patch(promo._id, { usedCount: promo.usedCount + 1 });
    }

    // Generate unique booking code
    let bookingCode: string = "";
    let attempts = 0;
    do {
      bookingCode = generateBookingCode();
      const existing = await ctx.db
        .query("bookings")
        .withIndex("by_bookingCode", (q) => q.eq("bookingCode", bookingCode))
        .first();
      if (!existing) break;
      attempts++;
    } while (attempts < 10);

    const now = Date.now();

    // Create the booking — userId is identity.subject (string), not user._id
    const bookingId = await ctx.db.insert("bookings", {
      userId,
      scheduleId: args.scheduleId,
      bookingCode,
      status: "pending",
      passengers: args.passengers,
      totalAmount,
      promoCode: args.promoCode?.toUpperCase(),
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      paymentStatus: "pending",
      notes: args.notes,
      createdAt: now,
      updatedAt: now,
    });

    // Deduct from available seats
    await ctx.db.patch(args.scheduleId, {
      availableSeats: schedule.availableSeats - args.passengers.length,
      updatedAt: now,
    });

    // Create notification
    await ctx.db.insert("notifications", {
      userId,
      type: "booking_confirmed",
      title: "Booking Created",
      message: `Your booking ${bookingCode} has been created. Complete payment to confirm.`,
      isRead: false,
      data: { bookingId },
      createdAt: now,
    });

    return { bookingId, bookingCode };
  },
});

/** Cancel a booking */
export const cancelBooking = mutation({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    // Check ownership or admin
    if (booking.userId !== identity.subject) {
      const profile = await ctx.db
        .query("userProfiles")
        .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
        .first();
      if (!profile || profile.accountType !== "admin") {
        throw new Error("Forbidden");
      }
    }

    if (!["pending", "confirmed"].includes(booking.status)) {
      throw new Error("This booking cannot be cancelled");
    }

    const now = Date.now();

    // Restore seats
    const schedule = await ctx.db.get(booking.scheduleId);
    if (schedule) {
      await ctx.db.patch(booking.scheduleId, {
        availableSeats: schedule.availableSeats + booking.passengers.length,
        updatedAt: now,
      });
    }

    await ctx.db.patch(args.bookingId, {
      status: "cancelled",
      updatedAt: now,
    });

    // Notification
    await ctx.db.insert("notifications", {
      userId: booking.userId,
      type: "booking_cancelled",
      title: "Booking Cancelled",
      message: `Your booking ${booking.bookingCode} has been cancelled.`,
      isRead: false,
      data: { bookingId: args.bookingId },
      createdAt: now,
    });
  },
});

/**
 * Get all confirmed bookings for a specific schedule.
 * Used by driver's passenger manifest page.
 * Admin or the schedule's assigned driver can access this.
 */
export const getBookingsBySchedule = query({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
 
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!profile) throw new Error("Profile not found");
 
    // Verify access: admin OR the assigned driver for this schedule
    if (profile.accountType !== "admin") {
      const schedule = await ctx.db.get(args.scheduleId);
      if (!schedule || schedule.driverId !== identity.subject)
        throw new Error("Forbidden");
    }
 
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_scheduleId", (q) => q.eq("scheduleId", args.scheduleId))
      .collect();
 
    return bookings
      .filter((b) => b.status === "confirmed")
      .sort((a, b) => a.createdAt - b.createdAt);
  },
});
 






































































