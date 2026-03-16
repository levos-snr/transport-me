/**
 * convex/payments.ts
 *
 * All payment queries + mutations — runs in the Convex V8 edge runtime.
 * No Node.js APIs here. pesafy lives in Next.js API routes.
 *
 * Payment flow:
 *   1. preparePayment    → validate booking, create payment row
 *   2. POST /api/payments/initiate  → fire STK Push (Next.js Node.js runtime)
 *   3. attachStkResponse → save Daraja checkout IDs
 *   4. PaymentModal polls POST /api/payments/query every 5s (STK Query to Daraja)
 *   5. STK Query updates Convex via handleMpesaCallback
 *   6. Daraja also POSTs to /api/mpesa/callback → handleMpesaCallback (backup)
 */

import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// ─────────────────────────────────────────────────────────────────────────────
// Queries
// ─────────────────────────────────────────────────────────────────────────────

export const getPayment = query({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) return null;
    if (payment.userId !== user._id) throw new Error("Forbidden");
    return payment;
  },
});

export const getPaymentByCheckoutId = query({
  args: { checkoutRequestId: v.string() },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_checkoutRequestId", (q) =>
        q.eq("checkoutRequestId", args.checkoutRequestId),
      )
      .first();
    if (!payment) return null;
    if (payment.userId !== user._id) throw new Error("Forbidden");
    return payment;
  },
});

export const getPaymentsByBooking = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");
    const booking = await ctx.db.get(args.bookingId);
    if (!booking || booking.userId !== user._id) throw new Error("Forbidden");
    return ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .collect();
  },
});

export const getMyWalletTransactions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");
    const txns = await ctx.db
      .query("walletTransactions")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();
    const sorted = txns.sort((a, b) => b.createdAt - a.createdAt);
    return args.limit ? sorted.slice(0, args.limit) : sorted;
  },
});

export const getMySpendingSummary = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const txns = await ctx.db
      .query("walletTransactions")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();

    const payments = txns.filter((t) => t.type === "payment");
    const totalSpent    = payments.reduce((s, t) => s + t.amount, 0);
    const totalRefunded = txns.filter((t) => t.type === "refund").reduce((s, t) => s + t.amount, 0);

    const now = new Date();
    const thisMonth = payments
      .filter((t) => {
        const d = new Date(t.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, t) => s + t.amount, 0);

    const monthlyBreakdown: { month: string; amount: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      const end   = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime();
      const amount = payments
        .filter((t) => t.createdAt >= start && t.createdAt <= end)
        .reduce((s, t) => s + t.amount, 0);
      monthlyBreakdown.push({ month: d.toLocaleString("en-KE", { month: "short" }), amount });
    }

    return {
      totalSpent,
      totalRefunded,
      netSpent: totalSpent - totalRefunded,
      thisMonth,
      transactionCount: payments.length,
      monthlyBreakdown,
    };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Public mutations — payment initiation
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Step 1: Validate booking + create pending payment row.
 * Called by PaymentModal before calling /api/payments/initiate.
 */
export const preparePayment = mutation({
  args: {
    bookingId:   v.id("bookings"),
    phoneNumber: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking)                         throw new Error("Booking not found");
    if (booking.userId !== user._id)      throw new Error("Forbidden");
    if (booking.paymentStatus === "paid") throw new Error("This booking is already paid");
    if (!["pending", "confirmed"].includes(booking.status)) {
      throw new Error(`Cannot pay for a booking with status: ${booking.status}`);
    }

    // Prevent double STK Push if one is already processing
    const existing = await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .collect();

    const alreadyProcessing = existing.find((p) => p.status === "processing");
    if (alreadyProcessing) {
      // Return the existing one so the client can resume polling
      return {
        paymentId:   alreadyProcessing._id,
        amount:      booking.totalAmount,
        bookingCode: booking.bookingCode,
        resumed:     true,
      };
    }

    const now = Date.now();
    const paymentId = await ctx.db.insert("payments", {
      userId:       user._id,
      bookingId:    args.bookingId,
      amount:       booking.totalAmount,
      phoneNumber:  args.phoneNumber,
      status:       "pending",
      attemptCount: existing.length + 1,
      createdAt:    now,
      updatedAt:    now,
    });

    return {
      paymentId,
      amount:      booking.totalAmount,
      bookingCode: booking.bookingCode,
      resumed:     false,
    };
  },
});

/**
 * Step 2 (success): Save Daraja checkout IDs after STK Push fires.
 * Called by /api/payments/initiate.
 */
export const attachStkResponse = mutation({
  args: {
    paymentId:         v.id("payments"),
    merchantRequestId: v.string(),
    checkoutRequestId: v.string(),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) throw new Error("Payment not found");
    // Idempotent — OK if already has these IDs
    await ctx.db.patch(args.paymentId, {
      merchantRequestId: args.merchantRequestId,
      checkoutRequestId: args.checkoutRequestId,
      status:            "processing",
      updatedAt:         Date.now(),
    });
    return { ok: true };
  },
});

/**
 * Step 2 (failure): Mark STK Push failed.
 * Called by /api/payments/initiate on error.
 */
export const markStkFailed = mutation({
  args: { paymentId: v.id("payments"), reason: v.string() },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentId);
    if (!payment) return { ok: false };
    if (payment.status === "completed") return { ok: true, note: "already completed" };
    await ctx.db.patch(args.paymentId, {
      status:        "failed",
      failureReason: args.reason,
      updatedAt:     Date.now(),
    });
    return { ok: true };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Public mutation: Daraja callback + STK Query result handler
// Called by BOTH /api/mpesa/callback AND /api/payments/query
// Must be idempotent — may be called multiple times for the same transaction.
// ─────────────────────────────────────────────────────────────────────────────

export const handleMpesaCallback = mutation({
  args: {
    checkoutRequestId:  v.string(),
    merchantRequestId:  v.string(),
    resultCode:         v.number(),
    resultDesc:         v.string(),
    mpesaReceiptNumber: v.optional(v.string()),
    amount:             v.optional(v.number()),
    phoneNumber:        v.optional(v.string()),
    transactionDate:    v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_checkoutRequestId", (q) =>
        q.eq("checkoutRequestId", args.checkoutRequestId),
      )
      .first();

    if (!payment) {
      console.error("[handleMpesaCallback] No payment found for:", args.checkoutRequestId);
      return { ok: false, error: "Payment not found" };
    }

    // ── IDEMPOTENCY: Don't double-process ────────────────────────────────────
    if (payment.status === "completed") {
      return { ok: true, note: "already completed" };
    }

    const now     = Date.now();
    const success = args.resultCode === 0;

    if (success) {
      // ── Mark payment completed ──────────────────────────────────────────────
      await ctx.db.patch(payment._id, {
        status:               "completed",
        mpesaReceiptNumber:   args.mpesaReceiptNumber,
        mpesaTransactionDate: args.transactionDate,
        resultCode:           args.resultCode,
        resultDesc:           args.resultDesc,
        updatedAt:            now,
      });

      // ── Confirm booking ─────────────────────────────────────────────────────
      const booking = await ctx.db.get(payment.bookingId);
      if (booking && booking.paymentStatus !== "paid") {
        await ctx.db.patch(payment.bookingId, {
          status:           "confirmed",
          paymentStatus:    "paid",
          paymentMethod:    "mpesa",
          paymentReference: args.mpesaReceiptNumber,
          paymentId:        payment._id,
          updatedAt:        now,
        });

        // ── Wallet transaction ────────────────────────────────────────────────
        // Check if wallet transaction already exists (idempotency)
        const existingTxn = await ctx.db
          .query("walletTransactions")
          .withIndex("by_bookingId", (q) => q.eq("bookingId", payment.bookingId))
          .first();

        if (!existingTxn) {
          await ctx.db.insert("walletTransactions", {
            userId:             payment.userId,
            type:               "payment",
            amount:             payment.amount,
            description:        `Booking ${booking.bookingCode}`,
            bookingId:          payment.bookingId,
            paymentId:          payment._id,
            mpesaReceiptNumber: args.mpesaReceiptNumber,
            createdAt:          now,
          });
        }

        // ── Notification ──────────────────────────────────────────────────────
        await ctx.db.insert("notifications", {
          userId:  payment.userId,
          type:    "payment_received",
          title:   "Payment Confirmed ✓",
          message: `KES ${payment.amount.toLocaleString()} received. Booking ${booking.bookingCode} confirmed.`,
          isRead:  false,
          data: {
            bookingId:     payment.bookingId,
            paymentId:     payment._id,
            receiptNumber: args.mpesaReceiptNumber,
          },
          createdAt: now,
        });
      }

      return { ok: true, status: "completed" };

    } else {
      // ── Mark failed ─────────────────────────────────────────────────────────
      // Don't mark failed if still processing (resultCode 1037 = timeout = may retry)
      const isDefinitelyFailed = args.resultCode !== 0;

      if (isDefinitelyFailed) {
        await ctx.db.patch(payment._id, {
          status:        "failed",
          resultCode:    args.resultCode,
          resultDesc:    args.resultDesc,
          failureReason: args.resultDesc,
          updatedAt:     now,
        });

        const booking = await ctx.db.get(payment.bookingId);
        await ctx.db.insert("walletTransactions", {
          userId:      payment.userId,
          type:        "failed",
          amount:      payment.amount,
          description: `Failed: ${args.resultDesc} — ${booking?.bookingCode ?? "booking"}`,
          bookingId:   payment.bookingId,
          paymentId:   payment._id,
          createdAt:   now,
        });

        await ctx.db.insert("notifications", {
          userId:    payment.userId,
          type:      "payment_failed",
          title:     "Payment Failed",
          message:   `M-Pesa payment of KES ${payment.amount.toLocaleString()} failed. ${args.resultDesc}`,
          isRead:    false,
          data:      { bookingId: payment.bookingId, paymentId: payment._id },
          createdAt: now,
        });
      }

      return { ok: true, status: "failed" };
    }
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Internal — kept for compatibility
// ─────────────────────────────────────────────────────────────────────────────

export const getBookingForPayment = internalQuery({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => ctx.db.get(args.bookingId),
});

export const countPaymentAttempts = internalQuery({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const p = await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .collect();
    return p.length;
  },
});

export const createPendingPayment = internalMutation({
  args: {
    userId: v.string(), bookingId: v.id("bookings"),
    amount: v.number(), phoneNumber: v.string(), attemptCount: v.number(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return ctx.db.insert("payments", { ...args, status: "pending", createdAt: now, updatedAt: now });
  },
});

export const attachCheckoutIds = internalMutation({
  args: {
    paymentId: v.id("payments"),
    merchantRequestId: v.string(),
    checkoutRequestId: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.paymentId, {
      merchantRequestId: args.merchantRequestId,
      checkoutRequestId: args.checkoutRequestId,
      status: "processing",
      updatedAt: Date.now(),
    });
  },
});

export const markPaymentFailed = internalMutation({
  args: { paymentId: v.id("payments"), reason: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.paymentId, {
      status: "failed", failureReason: args.reason, updatedAt: Date.now(),
    });
  },
});
