import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { api } from "./_generated/api";

// Get payment by ID
export const getById = query({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.paymentId);
  },
});

// Get payments by booking
export const getByBooking = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_booking", (q) => q.eq("bookingId", args.bookingId))
      .collect();
  },
});

// Get payments by user
export const getByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Create payment record
export const create = mutation({
  args: {
    bookingId: v.id("bookings"),
    userId: v.string(),
    amount: v.number(),
    currency: v.string(),
    method: v.union(v.literal("mpesa"), v.literal("card"), v.literal("cash")),
    transactionId: v.string(),
    phoneNumber: v.optional(v.union(v.string(), v.null())),
    metadata: v.optional(v.any()),
    checkoutRequestID: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("payments", {
      bookingId: args.bookingId,
      userId: args.userId,
      amount: args.amount,
      currency: args.currency,
      method: args.method,
      transactionId: args.transactionId,
      phoneNumber: args.phoneNumber || null,
      metadata: args.metadata || {},
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

// Update payment status
export const updateStatus = mutation({
  args: {
    paymentId: v.id("payments"),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    mpesaReceiptNumber: v.optional(v.union(v.string(), v.null())),
    failureReason: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, args) => {
    const updates: any = {
      status: args.status,
    };

    if (args.mpesaReceiptNumber !== undefined) {
      updates.mpesaReceiptNumber = args.mpesaReceiptNumber;
    }

    if (args.failureReason !== undefined) {
      updates.failureReason = args.failureReason;
    }

    if (args.status === "completed") {
      updates.completedAt = Date.now();
    }

    await ctx.db.patch(args.paymentId, updates);
    return args.paymentId;
  },
});

// Get payment by checkout request ID (for M-Pesa)
export const getByCheckoutRequestID = query({
  args: { checkoutRequestID: v.string() },
  handler: async (ctx, args) => {
    // Since we don't have an index for this, we'll search in metadata
    const payments = await ctx.db
      .query("payments")
      .filter((q) => 
        q.eq(q.field("status"), "pending")
      )
      .collect();
    
    return payments.find(p => 
      p.metadata && 
      typeof p.metadata === "object" && 
      "checkoutRequestID" in p.metadata &&
      p.metadata.checkoutRequestID === args.checkoutRequestID
    );
  },
});

// Initiate payment (placeholder - integrate with actual payment gateway)
export const initiatePayment = mutation({
  args: {
    bookingId: v.id("bookings"),
    paymentMethod: v.string(),
    amount: v.number(),
    phoneNumber: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // In a real implementation, this would:
    // 1. Call payment gateway API (M-Pesa, Stripe, etc.)
    // 2. Return payment URL or transaction ID
    // 3. Handle webhook callbacks
    
    // Create payment record directly to avoid circular reference
    const paymentId = await ctx.db.insert("payments", {
      bookingId: args.bookingId,
      userId: "", // Will be set from booking
      amount: args.amount,
      currency: "KES",
      method: args.paymentMethod as any,
      transactionId: `txn_${Date.now()}`,
      phoneNumber: args.phoneNumber || null,
      status: "pending",
      createdAt: Date.now(),
    });
    
    // For now, simulate payment initiation
    return {
      paymentId,
      paymentUrl: "#", // Would be actual payment gateway URL
      status: "pending",
    };
  },
});

// Verify payment (called from webhook)
export const verifyPayment = mutation({
  args: {
    paymentId: v.id("payments"),
    bookingId: v.id("bookings"),
    transactionId: v.string(),
    success: v.boolean(),
    mpesaReceiptNumber: v.optional(v.union(v.string(), v.null())),
    failureReason: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }
    
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) {
      throw new Error("Payment not found");
    }
    
    if (args.success) {
      // Reserve seat if not already reserved
      if (booking.status === "pending") {
        await ctx.runMutation(api.schedules.reserveSeats, {
          scheduleId: booking.scheduleId,
          seatCount: booking.numberOfSeats || 1,
        });
      }
      
      // Update payment
      await ctx.db.patch(args.paymentId, {
        status: "completed",
        mpesaReceiptNumber: args.mpesaReceiptNumber || null,
        completedAt: Date.now(),
      });
      
      // Update booking
      await ctx.runMutation(api.bookings.updatePaymentStatus, {
        bookingId: args.bookingId,
        paymentStatus: "paid",
        paymentMethod: payment.method,
      });
    } else {
      // Update payment
      await ctx.db.patch(args.paymentId, {
        status: "failed",
        failureReason: args.failureReason || null,
      });
      
      // Update booking
      await ctx.runMutation(api.bookings.updatePaymentStatus, {
        bookingId: args.bookingId,
        paymentStatus: "failed",
        paymentMethod: payment.method,
      });
    }
    
    return { success: args.success };
  },
});

// Process refund
export const processRefund = mutation({
  args: {
    paymentId: v.id("payments"),
    bookingId: v.id("bookings"),
    refundAmount: v.number(),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) {
      throw new Error("Payment not found");
    }
    
    if (payment.status !== "completed") {
      throw new Error("Cannot refund non-completed payment");
    }
    
    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }
    
    // Release seat
    await ctx.runMutation(api.schedules.releaseSeats, {
      scheduleId: booking.scheduleId,
      seatCount: booking.numberOfSeats || 1,
    });
    
    // Update payment status
    await ctx.db.patch(args.paymentId, {
      status: "refunded",
    });
    
    // Update booking refund status
    await ctx.db.patch(args.bookingId, {
      refundStatus: "processed",
      refundAmount: args.refundAmount,
      cancellationReason: args.reason,
    });
    
    // In real implementation, call payment gateway refund API
    return { success: true, refundAmount: args.refundAmount };
  },
});
