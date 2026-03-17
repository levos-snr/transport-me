/**
 * convex/driverEarnings.ts — Kitui Travellers Driver Earnings
 *
 * Per SRS §3.3 Payment Processing:
 *  REAL:  Records every earning when a user's M-Pesa payment is confirmed.
 *         Admin commission (15%) is deducted automatically.
 *  FAKE:  The "disburse" action marks status as "disbursed" in the DB only.
 *         No actual money is sent to the driver.
 *
 * TODO (in order):
 *  1. Register M-Pesa B2C shortcode with Safaricom (requires business account)
 *  2. Add MPESA_B2C_SHORTCODE, MPESA_INITIATOR_NAME, MPESA_INITIATOR_PASSWORD,
 *     MPESA_B2C_RESULT_URL, MPESA_B2C_QUEUE_URL to env vars
 *  3. Create /api/b2c/disburse route that calls mpesa.b2cPayment()
 *  4. Create /api/b2c/result route to receive Safaricom callback
 *  5. Replace markDisbursed mutation with real B2C initiation + callback handler
 *  6. Store mpesaReference (B2C ConversationID) on driverEarnings row
 */

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const COMMISSION_RATE = 0.15; // 15% admin commission

async function requireAdmin(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
    .first();
  if (!profile || profile.accountType !== "admin")
    throw new Error("Forbidden: admin access required");
  return { identity, profile };
}

async function requireDriverOrAdmin(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
    .first();
  if (!profile || !["admin", "driver"].includes(profile.accountType))
    throw new Error("Forbidden");
  return { identity, profile };
}

// ── Called internally by payments.ts when booking is confirmed ───────────────

export const createEarningRecord = mutation({
  args: {
    driverId: v.string(),
    bookingId: v.id("bookings"),
    scheduleId: v.id("schedules"),
    grossAmount: v.number(),
  },
  handler: async (ctx, args) => {
    // Verify caller is authenticated (internal use — called from payments.ts context)
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const commissionAmount = Math.round(args.grossAmount * COMMISSION_RATE);
    const netAmount = args.grossAmount - commissionAmount;
    const now = Date.now();

    return ctx.db.insert("driverEarnings", {
      driverId: args.driverId,
      bookingId: args.bookingId,
      scheduleId: args.scheduleId,
      grossAmount: args.grossAmount,
      commissionRate: COMMISSION_RATE,
      commissionAmount,
      netAmount,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });
  },
});

// ── Queries ───────────────────────────────────────────────────

/** Driver: their own earnings */
export const getMyEarnings = query({
  args: {
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireDriverOrAdmin(ctx);
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
      .first();

    // Drivers see only their own; admins can't use this route
    if (profile?.accountType !== "driver") throw new Error("Forbidden");

    let earnings = await ctx.db
      .query("driverEarnings")
      .withIndex("by_driverId", (q: any) => q.eq("driverId", identity.subject))
      .collect();

    if (args.status && args.status !== "all")
      earnings = earnings.filter((e) => e.status === args.status);

    const sorted = earnings.sort((a, b) => b.createdAt - a.createdAt);
    return args.limit ? sorted.slice(0, args.limit) : sorted;
  },
});

/** Driver: earnings summary */
export const getMyEarningsSummary = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
      .first();
    if (!profile || profile.accountType !== "driver") throw new Error("Forbidden");

    const earnings = await ctx.db
      .query("driverEarnings")
      .withIndex("by_driverId", (q: any) => q.eq("driverId", identity.subject))
      .collect();

    const totalGross   = earnings.reduce((s, e) => s + e.grossAmount, 0);
    const totalNet     = earnings.reduce((s, e) => s + e.netAmount, 0);
    const totalCommission = earnings.reduce((s, e) => s + e.commissionAmount, 0);
    const pending     = earnings.filter((e) => e.status === "pending").reduce((s, e) => s + e.netAmount, 0);
    const disbursed   = earnings.filter((e) => e.status === "disbursed").reduce((s, e) => s + e.netAmount, 0);
    const tripCount   = earnings.length;

    const now = new Date();
    const thisMonth = earnings
      .filter((e) => {
        const d = new Date(e.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, e) => s + e.netAmount, 0);

    const monthlyBreakdown: { month: string; gross: number; net: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime();
      const slice = earnings.filter((e) => e.createdAt >= start && e.createdAt <= end);
      monthlyBreakdown.push({
        month: d.toLocaleString("en-KE", { month: "short" }),
        gross: slice.reduce((s, e) => s + e.grossAmount, 0),
        net: slice.reduce((s, e) => s + e.netAmount, 0),
      });
    }

    return {
      totalGross,
      totalNet,
      totalCommission,
      pending,
      disbursed,
      tripCount,
      thisMonth,
      commissionRate: COMMISSION_RATE,
      monthlyBreakdown,
    };
  },
});

/** Admin: all driver earnings with filters */
export const getAllEarnings = query({
  args: {
    driverId: v.optional(v.string()),
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    let earnings = await ctx.db.query("driverEarnings").collect();
    if (args.driverId) earnings = earnings.filter((e) => e.driverId === args.driverId);
    if (args.status && args.status !== "all")
      earnings = earnings.filter((e) => e.status === args.status);
    const sorted = earnings.sort((a, b) => b.createdAt - a.createdAt);
    return args.limit ? sorted.slice(0, args.limit) : sorted;
  },
});

/** Admin: total commission earned by platform */
export const getAdminCommissionSummary = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const earnings = await ctx.db.query("driverEarnings").collect();
    const totalCommission = earnings.reduce((s, e) => s + e.commissionAmount, 0);
    const totalGross      = earnings.reduce((s, e) => s + e.grossAmount, 0);
    const pendingPayout   = earnings
      .filter((e) => e.status === "pending")
      .reduce((s, e) => s + e.netAmount, 0);

    const now = new Date();
    const thisMonth = earnings
      .filter((e) => {
        const d = new Date(e.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, e) => s + e.commissionAmount, 0);

    const monthlyBreakdown: { month: string; commission: number; gross: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime();
      const slice = earnings.filter((e) => e.createdAt >= start && e.createdAt <= end);
      monthlyBreakdown.push({
        month: d.toLocaleString("en-KE", { month: "short" }),
        commission: slice.reduce((s, e) => s + e.commissionAmount, 0),
        gross: slice.reduce((s, e) => s + e.grossAmount, 0),
      });
    }

    return {
      totalCommission,
      totalGross,
      pendingPayout,
      thisMonth,
      commissionRate: COMMISSION_RATE,
      monthlyBreakdown,
    };
  },
});

// ── Mutations ─────────────────────────────────────────────────

/**
 * TODO: Replace this with real M-Pesa B2C payment initiation.
 * Currently just marks the record as "disbursed" in the DB.
 * Real implementation should:
 *  1. Call /api/b2c/disburse with driverId, amount, phone
 *  2. Store the B2C ConversationID as mpesaReference
 *  3. Set status to "processing" (not "disbursed")
 *  4. Let /api/b2c/result callback set "disbursed" or "failed"
 */
export const markDisbursed = mutation({
  args: {
    earningId: v.id("driverEarnings"),
    // TODO: mpesaReference will come from real B2C callback
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const earning = await ctx.db.get(args.earningId);
    if (!earning) throw new Error("Earning record not found");
    if (earning.status === "disbursed")
      throw new Error("Already disbursed");

    await ctx.db.patch(args.earningId, {
      status: "disbursed",
      // TODO: mpesaReference: args.mpesaReference,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: earning.driverId,
      type: "payment_received",
      title: "Earnings Credited ✓",
      // TODO: Update message with actual M-Pesa receipt when B2C is live
      message: `KES ${earning.netAmount.toLocaleString()} earnings have been processed.`,
      isRead: false,
      data: { earningId: args.earningId },
      createdAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "driver_earning_disbursed",
      resource: "driverEarnings",
      resourceId: args.earningId,
      details: { driverId: earning.driverId, netAmount: earning.netAmount },
      createdAt: Date.now(),
    });
  },
});

/** Admin: bulk disburse all pending earnings for a driver */
export const bulkDisburseDriver = mutation({
  args: { driverId: v.string() },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const pending = await ctx.db
      .query("driverEarnings")
      .withIndex("by_driverId", (q: any) => q.eq("driverId", args.driverId))
      .collect();
    const toPay = pending.filter((e) => e.status === "pending");
    if (toPay.length === 0) throw new Error("No pending earnings for this driver");

    const totalNet = toPay.reduce((s, e) => s + e.netAmount, 0);
    const now = Date.now();

    for (const e of toPay) {
      await ctx.db.patch(e._id, { status: "disbursed", updatedAt: now });
    }

    await ctx.db.insert("notifications", {
      userId: args.driverId,
      type: "payment_received",
      title: "Earnings Batch Credited ✓",
      message: `KES ${totalNet.toLocaleString()} from ${toPay.length} trip(s) processed.`,
      isRead: false,
      createdAt: now,
    });

    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "driver_earnings_bulk_disbursed",
      resource: "driverEarnings",
      details: { driverId: args.driverId, count: toPay.length, totalNet },
      createdAt: now,
    });

    return { count: toPay.length, totalNet };
  },
});
