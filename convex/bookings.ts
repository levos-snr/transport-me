import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { api } from "./_generated/api";

// Generate unique booking code
function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Get booking by ID
export const getById = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.bookingId);
  },
});

// Get booking by code
export const getByCode = query({
  args: { bookingCode: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("bookings")
      .withIndex("by_booking_code", (q) => q.eq("bookingCode", args.bookingCode))
      .first();
  },
});

// Get bookings by user
export const getByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("bookings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Get all bookings (staff/admin)
export const getAll = query({
  args: {
    status: v.optional(v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("completed")
    )),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("bookings")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
    }
    
    return await ctx.db.query("bookings").order("desc").collect();
  },
});

// Create booking
export const create = mutation({
  args: {
    userId: v.string(),
    routeId: v.id("routes"),
    scheduleId: v.id("schedules"),
    passengerName: v.string(),
    passengerPhone: v.string(),
    passengerEmail: v.string(),
    seatNumber: v.number(),
    travelDate: v.string(),
    amount: v.number(),
    numberOfSeats: v.optional(v.number()),
    passengers: v.optional(v.array(v.object({
      name: v.string(),
      phone: v.string(),
      idNumber: v.optional(v.string()),
    }))),
    promoCode: v.optional(v.string()),
    discountAmount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Generate unique booking code
    let bookingCode = generateBookingCode();
    let exists = await ctx.db
      .query("bookings")
      .withIndex("by_booking_code", (q) => q.eq("bookingCode", bookingCode))
      .first();
    
    while (exists) {
      bookingCode = generateBookingCode();
      exists = await ctx.db
        .query("bookings")
        .withIndex("by_booking_code", (q) => q.eq("bookingCode", bookingCode))
        .first();
    }
    
    const now = Date.now();
    const finalAmount = args.discountAmount ? args.amount - args.discountAmount : args.amount;
    
    return await ctx.db.insert("bookings", {
      userId: args.userId,
      routeId: args.routeId,
      scheduleId: args.scheduleId,
      bookingCode,
      passengerName: args.passengerName,
      passengerPhone: args.passengerPhone,
      passengerEmail: args.passengerEmail,
      seatNumber: args.seatNumber,
      travelDate: args.travelDate,
      numberOfSeats: args.numberOfSeats,
      passengers: args.passengers,
      amount: finalAmount,
      status: "pending",
      paymentStatus: "pending",
      paymentMethod: null,
      promoCode: args.promoCode,
      discountAmount: args.discountAmount,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Update booking status
export const updateStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("completed")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.bookingId, {
      status: args.status,
      updatedAt: Date.now(),
    });
    return args.bookingId;
  },
});

// Update payment status
export const updatePaymentStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed")
    ),
    paymentMethod: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }
    
    await ctx.db.patch(args.bookingId, {
      paymentStatus: args.paymentStatus,
      paymentMethod: args.paymentMethod || booking.paymentMethod,
      status: args.paymentStatus === "paid" ? "confirmed" : booking.status,
      updatedAt: Date.now(),
    });
    
    return args.bookingId;
  },
});

// Cancel booking
export const cancel = mutation({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }
    
    // Release seats if booking was confirmed
    if (booking.status === "confirmed" || booking.paymentStatus === "paid") {
      await ctx.runMutation(api.schedules.releaseSeats, {
        scheduleId: booking.scheduleId,
        seatCount: 1,
      });
    }
    
    await ctx.db.patch(args.bookingId, {
      status: "cancelled",
      updatedAt: Date.now(),
    });
    
    return args.bookingId;
  },
});

