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
    luggageType: v.optional(v.union(v.literal("standard"), v.literal("extra"))),
    pickupPoint: v.optional(v.string()),
    dropOffPoint: v.optional(v.string()),
    insuranceIncluded: v.optional(v.boolean()),
    insuranceAmount: v.optional(v.number()),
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
    let finalAmount = args.discountAmount ? args.amount - args.discountAmount : args.amount;
    
    // Add insurance amount if included
    if (args.insuranceIncluded && args.insuranceAmount) {
      finalAmount += args.insuranceAmount;
    }
    
    // Add extra luggage fee if selected
    if (args.luggageType === "extra") {
      finalAmount += 200; // KES 200 for extra luggage
    }
    
    const bookingId = await ctx.db.insert("bookings", {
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
      luggageType: args.luggageType ?? null,
      pickupPoint: args.pickupPoint ?? null,
      dropOffPoint: args.dropOffPoint ?? null,
      insuranceIncluded: args.insuranceIncluded || false,
      insuranceAmount: args.insuranceAmount,
      createdAt: now,
      updatedAt: now,
    });

    // Award loyalty points for booking (50 points)
    await ctx.runMutation(api.loyalty.awardPoints, {
      userId: args.userId,
      points: 50,
      description: "Booked a trip",
      relatedBookingId: bookingId,
    });

    return bookingId;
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

// Cancel booking with refund calculation
export const cancel = mutation({
  args: { 
    bookingId: v.id("bookings"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }
    
    if (booking.status === "cancelled" || booking.status === "completed") {
      throw new Error("Cannot cancel this booking");
    }

    // Get schedule to check departure time
    const schedule = await ctx.db.get(booking.scheduleId);
    if (!schedule) {
      throw new Error("Schedule not found");
    }

    // Calculate refund (inline calculation to avoid importing Next.js code)
    const departureDateTime = new Date(`${booking.travelDate}T${schedule.departureTime}`);
    const now = new Date();
    const hoursUntilDeparture = (departureDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    // Cancellation policy constants
    const FULL_REFUND_HOURS = 24;
    const PARTIAL_REFUND_HOURS = 12;
    const NO_REFUND_HOURS = 2;
    const PARTIAL_REFUND_PERCENTAGE = 50;
    
    let refundAmount = 0;
    let cancellationFee = 0;
    let canRefund = true;
    let refundReason = "";
    
    if (hoursUntilDeparture >= FULL_REFUND_HOURS) {
      refundAmount = booking.amount;
      cancellationFee = 0;
      refundReason = `Full refund: Cancelled more than ${FULL_REFUND_HOURS} hours before departure.`;
    } else if (hoursUntilDeparture >= PARTIAL_REFUND_HOURS) {
      refundAmount = Math.round(booking.amount * (PARTIAL_REFUND_PERCENTAGE / 100));
      cancellationFee = booking.amount - refundAmount;
      refundReason = `Partial refund (${PARTIAL_REFUND_PERCENTAGE}%): Cancelled between ${PARTIAL_REFUND_HOURS} and ${FULL_REFUND_HOURS} hours before departure.`;
    } else if (hoursUntilDeparture >= NO_REFUND_HOURS) {
      refundAmount = 0;
      cancellationFee = booking.amount;
      canRefund = false;
      refundReason = `No refund: Cancelled between ${NO_REFUND_HOURS} and ${PARTIAL_REFUND_HOURS} hours before departure.`;
    } else {
      refundAmount = 0;
      cancellationFee = booking.amount;
      canRefund = false;
      refundReason = `No refund: Cancellation not allowed less than ${NO_REFUND_HOURS} hours before departure.`;
    }
    
    const refundCalculation = {
      refundAmount,
      cancellationFee,
      canRefund,
      reason: refundReason,
    };

    // Release seats
    if (booking.status === "confirmed" || booking.paymentStatus === "paid") {
      await ctx.runMutation(api.schedules.releaseSeats, {
        scheduleId: booking.scheduleId,
        seatCount: booking.numberOfSeats || 1,
      });
    }
    
    // Update booking
    await ctx.db.patch(args.bookingId, {
      status: "cancelled",
      cancellationReason: args.reason || refundCalculation.reason,
      refundAmount: refundCalculation.refundAmount,
      refundStatus: refundCalculation.canRefund ? "pending" : "none",
      updatedAt: Date.now(),
    });
    
    // Process refund if applicable
    if (refundCalculation.canRefund && refundCalculation.refundAmount > 0) {
      // Get payment record
      const payments = await ctx.db
        .query("payments")
        .withIndex("by_booking", (q) => q.eq("bookingId", args.bookingId))
        .filter((q) => q.eq(q.field("status"), "completed"))
        .collect();

      if (payments.length > 0) {
        const payment = payments[0];
        // Initiate refund process
        await ctx.runMutation(api.payments.processRefund, {
          paymentId: payment._id,
          bookingId: args.bookingId,
          refundAmount: refundCalculation.refundAmount,
          reason: args.reason || refundCalculation.reason,
        });
      }
    }
    
    return {
      bookingId: args.bookingId,
      refundAmount: refundCalculation.refundAmount,
      cancellationFee: refundCalculation.cancellationFee,
      canRefund: refundCalculation.canRefund,
    };
  },
});

// Modify booking
export const modify = mutation({
  args: {
    bookingId: v.id("bookings"),
    newScheduleId: v.optional(v.id("schedules")),
    newTravelDate: v.optional(v.string()),
    newSeatNumber: v.optional(v.number()),
    newPassengerDetails: v.optional(v.object({
      name: v.optional(v.string()),
      phone: v.optional(v.string()),
      email: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    if (booking.status === "cancelled" || booking.status === "completed") {
      throw new Error("Cannot modify cancelled or completed booking");
    }

    // Check if modification is allowed (at least 24 hours before departure)
    const schedule = await ctx.db.get(booking.scheduleId);
    if (!schedule) {
      throw new Error("Schedule not found");
    }

    const departureDateTime = new Date(`${booking.travelDate}T${schedule.departureTime}`);
    const hoursUntilDeparture = (departureDateTime.getTime() - Date.now()) / (1000 * 60 * 60);

    if (hoursUntilDeparture < 24) {
      throw new Error("Modifications are only allowed at least 24 hours before departure");
    }

    const changes: any = {};
    const modificationHistory = booking.modificationHistory || [];
    let modificationFee = 0;

    // Handle schedule/date change
    if (args.newScheduleId && args.newScheduleId !== booking.scheduleId) {
      const newSchedule = await ctx.db.get(args.newScheduleId);
      if (!newSchedule) {
        throw new Error("New schedule not found");
      }

      // Release old seats
      await ctx.runMutation(api.schedules.releaseSeats, {
        scheduleId: booking.scheduleId,
        seatCount: booking.numberOfSeats || 1,
      });

      // Reserve new seats
      await ctx.runMutation(api.schedules.reserveSeats, {
        scheduleId: args.newScheduleId,
        seatCount: booking.numberOfSeats || 1,
      });

      changes.scheduleId = { from: booking.scheduleId, to: args.newScheduleId };
      changes.travelDate = { from: booking.travelDate, to: args.newTravelDate || newSchedule.date };
      modificationFee += 100; // KSh 100 modification fee
    } else if (args.newTravelDate && args.newTravelDate !== booking.travelDate) {
      changes.travelDate = { from: booking.travelDate, to: args.newTravelDate };
      modificationFee += 50; // KSh 50 for date-only change
    }

    // Handle seat change
    if (args.newSeatNumber && args.newSeatNumber !== booking.seatNumber) {
      changes.seatNumber = { from: booking.seatNumber, to: args.newSeatNumber };
      // No fee for seat change if within same schedule
    }

    // Handle passenger details change
    if (args.newPassengerDetails) {
      const passengerChanges: any = {};
      if (args.newPassengerDetails.name && args.newPassengerDetails.name !== booking.passengerName) {
        passengerChanges.name = { from: booking.passengerName, to: args.newPassengerDetails.name };
      }
      if (args.newPassengerDetails.phone && args.newPassengerDetails.phone !== booking.passengerPhone) {
        passengerChanges.phone = { from: booking.passengerPhone, to: args.newPassengerDetails.phone };
      }
      if (args.newPassengerDetails.email && args.newPassengerDetails.email !== booking.passengerEmail) {
        passengerChanges.email = { from: booking.passengerEmail, to: args.newPassengerDetails.email };
      }
      if (Object.keys(passengerChanges).length > 0) {
        changes.passengerDetails = passengerChanges;
      }
    }

    // Update booking
    const updateData: any = {
      updatedAt: Date.now(),
    };

    if (args.newScheduleId) {
      updateData.scheduleId = args.newScheduleId;
    }
    if (args.newTravelDate) {
      updateData.travelDate = args.newTravelDate;
    }
    if (args.newSeatNumber) {
      updateData.seatNumber = args.newSeatNumber;
    }
    if (args.newPassengerDetails) {
      if (args.newPassengerDetails.name) updateData.passengerName = args.newPassengerDetails.name;
      if (args.newPassengerDetails.phone) updateData.passengerPhone = args.newPassengerDetails.phone;
      if (args.newPassengerDetails.email) updateData.passengerEmail = args.newPassengerDetails.email;
    }

    if (modificationFee > 0) {
      updateData.modificationFee = (booking.modificationFee || 0) + modificationFee;
      updateData.amount = booking.amount + modificationFee;
    }

    modificationHistory.push({
      modifiedAt: Date.now(),
      changes,
      modificationFee: modificationFee > 0 ? modificationFee : undefined,
    });

    updateData.modificationHistory = modificationHistory;

    await ctx.db.patch(args.bookingId, updateData);

    return {
      bookingId: args.bookingId,
      modificationFee,
      changes,
    };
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
