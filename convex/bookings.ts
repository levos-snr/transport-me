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
        seatCount: booking.numberOfSeats || 1,
      });
    }
    
    await ctx.db.patch(args.bookingId, {
      status: "cancelled",
      updatedAt: Date.now(),
    });
    
    return args.bookingId;
  },
});

// Get editable bookings (pending or confirmed, not cancelled/completed)
export const getEditable = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) =>
        q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "confirmed")
        )
      )
      .collect();

    // Filter out bookings that are too close to departure (less than 2 hours)
    const now = Date.now();
    const editableBookings = [];

    for (const booking of bookings) {
      const schedule = await ctx.db.get(booking.scheduleId);
      if (schedule) {
        const departureDateTime = new Date(`${booking.travelDate}T${schedule.departureTime}`);
        const hoursUntilDeparture = (departureDateTime.getTime() - now) / (1000 * 60 * 60);
        
        if (hoursUntilDeparture >= 2) {
          editableBookings.push(booking);
        }
      }
    }

    return editableBookings;
  },
});

// Update booking details
export const update = mutation({
  args: {
    bookingId: v.id("bookings"),
    scheduleId: v.optional(v.id("schedules")),
    travelDate: v.optional(v.string()),
    seatNumber: v.optional(v.number()),
    numberOfSeats: v.optional(v.number()),
    passengerName: v.optional(v.string()),
    passengerPhone: v.optional(v.string()),
    passengerEmail: v.optional(v.string()),
    passengers: v.optional(v.array(v.object({
      name: v.string(),
      phone: v.string(),
      idNumber: v.optional(v.string()),
    }))),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    // Validate booking can be edited
    if (booking.status === "cancelled" || booking.status === "completed") {
      throw new Error("Cannot edit cancelled or completed bookings");
    }

    // Check if travel date is too close (less than 2 hours before departure)
    if (args.travelDate || args.scheduleId) {
      const newScheduleId = args.scheduleId || booking.scheduleId;
      const newTravelDate = args.travelDate || booking.travelDate;
      const schedule = await ctx.db.get(newScheduleId);
      
      if (schedule) {
        const departureDateTime = new Date(`${newTravelDate}T${schedule.departureTime}`);
        const now = new Date();
        const hoursUntilDeparture = (departureDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
        
        if (hoursUntilDeparture < 2) {
          throw new Error("Cannot change booking less than 2 hours before departure");
        }
      }
    }

    // Handle seat changes
    const oldSeatCount = booking.numberOfSeats || 1;
    const newSeatCount = args.numberOfSeats || oldSeatCount;
    const seatChanged = args.seatNumber !== undefined && args.seatNumber !== booking.seatNumber;
    const scheduleChanged = args.scheduleId !== undefined && args.scheduleId !== booking.scheduleId;
    const seatCountChanged = newSeatCount !== oldSeatCount;

    // Release old seats if schedule or seat changed
    if ((scheduleChanged || seatChanged || seatCountChanged) && 
        (booking.status === "confirmed" || booking.paymentStatus === "paid")) {
      await ctx.runMutation(api.schedules.releaseSeats, {
        scheduleId: booking.scheduleId,
        seatCount: oldSeatCount,
      });
    }

    // Reserve new seats if schedule or seat changed
    if (scheduleChanged || seatChanged || seatCountChanged) {
      const targetScheduleId = args.scheduleId || booking.scheduleId;
      await ctx.runMutation(api.schedules.reserveSeats, {
        scheduleId: targetScheduleId,
        seatCount: newSeatCount,
      });
    }

    // Get route to recalculate amount if needed
    let newAmount = booking.amount;
    if (scheduleChanged) {
      const newSchedule = await ctx.db.get(args.scheduleId!);
      const route = await ctx.db.get(booking.routeId);
      if (route && newSchedule) {
        newAmount = route.fare * newSeatCount;
        // Apply discount if exists
        if (booking.discountAmount) {
          newAmount = newAmount - booking.discountAmount;
        }
      }
    } else if (seatCountChanged) {
      const route = await ctx.db.get(booking.routeId);
      if (route) {
        newAmount = route.fare * newSeatCount;
        // Apply discount if exists
        if (booking.discountAmount) {
          newAmount = newAmount - booking.discountAmount;
        }
      }
    }

    // Update booking
    const updates: any = {
      updatedAt: Date.now(),
    };

    if (args.scheduleId !== undefined) updates.scheduleId = args.scheduleId;
    if (args.travelDate !== undefined) updates.travelDate = args.travelDate;
    if (args.seatNumber !== undefined) updates.seatNumber = args.seatNumber;
    if (args.numberOfSeats !== undefined) updates.numberOfSeats = args.numberOfSeats;
    if (args.passengerName !== undefined) updates.passengerName = args.passengerName;
    if (args.passengerPhone !== undefined) updates.passengerPhone = args.passengerPhone;
    if (args.passengerEmail !== undefined) updates.passengerEmail = args.passengerEmail;
    if (args.passengers !== undefined) updates.passengers = args.passengers;
    if (newAmount !== booking.amount) updates.amount = newAmount;

    await ctx.db.patch(args.bookingId, updates);
    
    return args.bookingId;
  },
});

