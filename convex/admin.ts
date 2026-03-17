/**
 * convex/admin.ts
 *
 * All admin-only mutations — ban/unban, role changes, stats queries,
 * promo codes, driver verification, audit logs.
 *
 * KEY CHANGE: Removed all calls to auth.api.banUser / auth.api.removeUser /
 * auth.api.setUserRole because those methods require the Better Auth admin
 * plugin, which we've removed (it breaks the Convex component's fixed schema).
 *
 * Ban management now uses userProfiles.isBanned / banReason / banExpiresAt.
 * Role management uses userProfiles.accountType (unchanged).
 * Delete just removes the userProfiles row (Better Auth session will expire naturally).
 */

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// ── Helper ────────────────────────────────────────────────────

async function requireAdmin(ctx: Parameters<typeof authComponent.getAuthUser>[0]) {
  const user = await authComponent.getAuthUser(ctx);
  if (!user) throw new Error("Not authenticated");

  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q) => q.eq("userId", user._id))
    .first();

  if (!profile || profile.accountType !== "admin") {
    throw new Error("Forbidden: admin access required");
  }

  return { user, profile };
}

// ── Dashboard stats ───────────────────────────────────────────

export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);

    const [allProfiles, allBookings, allRoutes] = await Promise.all([
      ctx.db.query("userProfiles").collect(),
      ctx.db.query("bookings").collect(),
      ctx.db.query("routes").collect(),
    ]);

    const totalRevenue = allBookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const activeBookings = allBookings.filter(
      (b) => b.status === "confirmed" || b.status === "pending",
    ).length;

    const activeRoutes = allRoutes.filter((r) => r.isActive).length;

    const pendingDrivers = allProfiles.filter(
      (p) => p.accountType === "driver" && !p.isVerifiedDriver,
    ).length;

    // Monthly revenue (last 6 months)
    const now = Date.now();
    const months: { month: string; value: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now);
      d.setMonth(d.getMonth() - i);
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime();
      const value = allBookings
        .filter(
          (b) =>
            b.paymentStatus === "paid" &&
            b.createdAt >= monthStart &&
            b.createdAt <= monthEnd,
        )
        .reduce((sum, b) => sum + b.totalAmount, 0);

      months.push({
        month: d.toLocaleString("en-KE", { month: "short" }),
        value,
      });
    }

    return {
      totalRevenue,
      activeBookings,
      totalUsers: allProfiles.length,
      activeRoutes,
      pendingDrivers,
      monthlyRevenue: months,
    };
  },
});

export const getRecentBookings = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const bookings = await ctx.db.query("bookings").collect();
    return bookings
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, args.limit ?? 10);
  },
});

// ── User management ───────────────────────────────────────────

export const listAllProfiles = query({
  args: {
    accountType: v.optional(
      v.union(v.literal("user"), v.literal("driver"), v.literal("admin")),
    ),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    let profiles = await ctx.db.query("userProfiles").collect();

    if (args.accountType) {
      profiles = profiles.filter((p) => p.accountType === args.accountType);
    }
    if (args.search) {
      const s = args.search.toLowerCase();
      profiles = profiles.filter(
        (p) =>
          p.userId.toLowerCase().includes(s) ||
          (p.phone ?? "").includes(s) ||
          (p.vehicleNumber ?? "").toLowerCase().includes(s),
      );
    }

    return profiles.sort((a, b) => b.createdAt - a.createdAt);
  },
});

/**
 * Ban a user — sets isBanned on their userProfiles row.
 * Does NOT require the Better Auth admin plugin.
 */
export const banUser = mutation({
  args: {
    userId: v.string(),
    reason: v.optional(v.string()),
    banExpiresIn: v.optional(v.number()), // seconds from now, omit = permanent
  },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!profile) throw new Error("User profile not found");

    const banExpiresAt = args.banExpiresIn
      ? Date.now() + args.banExpiresIn * 1000
      : undefined;

    await ctx.db.patch(profile._id, {
      isBanned: true,
      banReason: args.reason ?? "Violation of terms of service",
      banExpiresAt,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: "user_banned",
      resource: "userProfiles",
      resourceId: args.userId,
      details: { reason: args.reason, banExpiresAt },
      createdAt: Date.now(),
    });
  },
});

/**
 * Unban a user — clears isBanned fields.
 */
export const unbanUser = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!profile) throw new Error("User profile not found");

    await ctx.db.patch(profile._id, {
      isBanned: false,
      banReason: undefined,
      banExpiresAt: undefined,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: "user_unbanned",
      resource: "userProfiles",
      resourceId: args.userId,
      createdAt: Date.now(),
    });
  },
});

/**
 * Delete a user — removes the userProfiles row.
 * Their Better Auth session will expire naturally.
 * Does NOT call auth.api.removeUser (requires admin plugin).
 */
export const deleteUser = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (profile) await ctx.db.delete(profile._id);

    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: "user_deleted",
      resource: "userProfiles",
      resourceId: args.userId,
      createdAt: Date.now(),
    });
  },
});

/**
 * Promote user to admin — updates accountType in userProfiles.
 * Does NOT call auth.api.setUserRole (requires admin plugin).
 */
export const promoteToAdmin = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!profile) throw new Error("User profile not found");

    await ctx.db.patch(profile._id, {
      accountType: "admin",
      updatedAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: "user_promoted_to_admin",
      resource: "userProfiles",
      resourceId: profile._id,
      createdAt: Date.now(),
    });
  },
});

/**
 * Revoke admin access — sets accountType back to "user".
 */
export const revokeAdminAccess = mutation({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!profile) throw new Error("User profile not found");

    await ctx.db.patch(profile._id, {
      accountType: "user",
      updatedAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: "admin_access_revoked",
      resource: "userProfiles",
      resourceId: profile._id,
      createdAt: Date.now(),
    });
  },
});

// ── Route management ──────────────────────────────────────────

export const getAllRoutesAdmin = query({
  args: {
    search: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    let routes = await ctx.db.query("routes").collect();

    if (args.isActive !== undefined) {
      routes = routes.filter((r) => r.isActive === args.isActive);
    }
    if (args.search) {
      const s = args.search.toLowerCase();
      routes = routes.filter(
        (r) =>
          r.name.toLowerCase().includes(s) ||
          r.origin.toLowerCase().includes(s) ||
          r.destination.toLowerCase().includes(s),
      );
    }

    return routes.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const toggleRouteActive = mutation({
  args: { routeId: v.id("routes"), isActive: v.boolean() },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);
    await ctx.db.patch(args.routeId, { isActive: args.isActive, updatedAt: Date.now() });
    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: args.isActive ? "route_activated" : "route_deactivated",
      resource: "routes",
      resourceId: args.routeId,
      createdAt: Date.now(),
    });
  },
});

// ── Bookings management ───────────────────────────────────────

export const getAllBookingsAdmin = query({
  args: {
    search: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("confirmed"),
        v.literal("cancelled"),
        v.literal("completed"),
        v.literal("refunded"),
      ),
    ),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    let bookings = await ctx.db.query("bookings").collect();

    if (args.status) {
      bookings = bookings.filter((b) => b.status === args.status);
    }
    if (args.search) {
      const s = args.search.toLowerCase();
      bookings = bookings.filter(
        (b) =>
          b.bookingCode.toLowerCase().includes(s) ||
          b.userId.toLowerCase().includes(s),
      );
    }

    bookings.sort((a, b) => b.createdAt - a.createdAt);
    if (args.limit) return bookings.slice(0, args.limit);
    return bookings;
  },
});

export const cancelBookingAdmin = mutation({
  args: { bookingId: v.id("bookings"), reason: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");
    if (!["pending", "confirmed"].includes(booking.status)) {
      throw new Error("Booking cannot be cancelled");
    }

    const now = Date.now();

    const schedule = await ctx.db.get(booking.scheduleId);
    if (schedule) {
      await ctx.db.patch(booking.scheduleId, {
        availableSeats: schedule.availableSeats + booking.passengers.length,
        updatedAt: now,
      });
    }

    await ctx.db.patch(args.bookingId, { status: "cancelled", updatedAt: now });

    await ctx.db.insert("notifications", {
      userId: booking.userId,
      type: "booking_cancelled",
      title: "Booking Cancelled by Admin",
      message: `Your booking ${booking.bookingCode} was cancelled.${args.reason ? ` Reason: ${args.reason}` : ""}`,
      isRead: false,
      createdAt: now,
    });

    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: "booking_cancelled_by_admin",
      resource: "bookings",
      resourceId: args.bookingId,
      details: { reason: args.reason },
      createdAt: now,
    });
  },
});

// ── Drivers ───────────────────────────────────────────────────

export const getDriverProfiles = query({
  args: { verified: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    let drivers = await ctx.db
      .query("userProfiles")
      .withIndex("by_accountType", (q) => q.eq("accountType", "driver"))
      .collect();

    if (args.verified !== undefined) {
      drivers = drivers.filter((d) => d.isVerifiedDriver === args.verified);
    }

    return drivers.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const verifyDriver = mutation({
  args: { userId: v.string(), isVerified: v.boolean() },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!profile) throw new Error("Driver profile not found");
    if (profile.accountType !== "driver") throw new Error("User is not a driver");

    await ctx.db.patch(profile._id, {
      isVerifiedDriver: args.isVerified,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("notifications", {
      userId: args.userId,
      type: "system",
      title: args.isVerified ? "Driver Account Verified ✓" : "Driver Verification Removed",
      message: args.isVerified
        ? "Your driver account has been verified by admin. You can now be assigned to routes."
        : "Your driver verification status has been removed. Contact admin for details.",
      isRead: false,
      createdAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: args.isVerified ? "driver_verified" : "driver_unverified",
      resource: "userProfiles",
      resourceId: args.userId,
      createdAt: Date.now(),
    });
  },
});

// ── Promo codes ───────────────────────────────────────────────

export const listPromoCodes = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const codes = await ctx.db.query("promoCodes").collect();
    return codes.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const createPromoCode = mutation({
  args: {
    code:          v.string(),
    discountType:  v.union(v.literal("percentage"), v.literal("fixed")),
    discountValue: v.number(),
    description:   v.optional(v.string()),
    maxUses:       v.optional(v.number()),
    expiresAt:     v.optional(v.number()), // Unix ms timestamp
  },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);

    const code = args.code.toUpperCase().trim();
    const existing = await ctx.db
      .query("promoCodes")
      .withIndex("by_code", (q) => q.eq("code", code))
      .first();
    if (existing) throw new Error(`Promo code ${code} already exists`);

    if (args.discountType === "percentage" && (args.discountValue <= 0 || args.discountValue > 100))
      throw new Error("Percentage discount must be between 1 and 100");
    if (args.discountType === "fixed" && args.discountValue <= 0)
      throw new Error("Fixed discount must be positive");

    return ctx.db.insert("promoCodes", {
      code,
      discountType:  args.discountType,
      discountValue: args.discountValue,
      description:   args.description,
      maxUses:       args.maxUses,
      expiresAt:     args.expiresAt,
      usedCount:     0,
      isActive:      true,
      createdBy:     admin._id,
      createdAt:     Date.now(),
    });
  },
});

export const updatePromoCode = mutation({
  args: {
    promoId:       v.id("promoCodes"),
    code:          v.optional(v.string()),
    discountType:  v.optional(v.union(v.literal("percentage"), v.literal("fixed"))),
    discountValue: v.optional(v.number()),
    description:   v.optional(v.string()),
    maxUses:       v.optional(v.number()),
    expiresAt:     v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const promo = await ctx.db.get(args.promoId);
    if (!promo) throw new Error("Promo code not found");

    const { promoId, ...updates } = args;
    const patch: Record<string, any> = {};
    for (const [k, val] of Object.entries(updates)) {
      if (val !== undefined) patch[k] = val;
    }
    if (patch.code) patch.code = (patch.code as string).toUpperCase().trim();

    await ctx.db.patch(promoId, patch);
  },
});

export const togglePromoCode = mutation({
  args: { promoId: v.id("promoCodes"), isActive: v.boolean() },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);
    await ctx.db.patch(args.promoId, { isActive: args.isActive });
    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: args.isActive ? "promo_activated" : "promo_deactivated",
      resource: "promoCodes",
      resourceId: args.promoId,
      createdAt: Date.now(),
    });
  },
});

export const deletePromoCode = mutation({
  args: { promoId: v.id("promoCodes") },
  handler: async (ctx, args) => {
    const { user: admin } = await requireAdmin(ctx);
    const promo = await ctx.db.get(args.promoId);
    if (!promo) throw new Error("Promo code not found");
    await ctx.db.delete(args.promoId);
    await ctx.db.insert("auditLogs", {
      actorId: admin._id,
      action: "promo_deleted",
      resource: "promoCodes",
      resourceId: args.promoId,
      details: { code: promo.code },
      createdAt: Date.now(),
    });
  },
});

// ── Validate promo code (for booking flow) ────────────────────

export const validatePromoCode = query({
  args: { code: v.string(), amount: v.number() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const promo = await ctx.db
      .query("promoCodes")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();

    if (!promo)          return { valid: false, error: "Invalid promo code" };
    if (!promo.isActive) return { valid: false, error: "This promo code is disabled" };
    if (promo.expiresAt && promo.expiresAt < Date.now())
                         return { valid: false, error: "This promo code has expired" };
    if (promo.maxUses && promo.usedCount >= promo.maxUses)
                         return { valid: false, error: "This promo code has been fully used" };

    const discount =
      promo.discountType === "percentage"
        ? Math.round((args.amount * promo.discountValue) / 100)
        : Math.min(promo.discountValue, args.amount);

    return {
      valid: true,
      discount,
      finalAmount: args.amount - discount,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
    };
  },
});

// ── Admin commission / earnings ───────────────────────────────

const ADMIN_COMMISSION_RATE = 0.15;

export const getAdminEarnings = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const paidBookings = await ctx.db
      .query("bookings")
      .withIndex("by_paymentStatus", (q) => q.eq("paymentStatus", "paid"))
      .collect();

    const sorted = paidBookings.sort((a, b) => b.createdAt - a.createdAt);
    const list   = args.limit ? sorted.slice(0, args.limit) : sorted;

    const entries = list.map((b) => ({
      bookingId:        b._id,
      bookingCode:      b.bookingCode,
      totalFare:        b.totalAmount,
      adminCommission:  Math.round(b.totalAmount * ADMIN_COMMISSION_RATE),
      driverPayout:     Math.round(b.totalAmount * (1 - ADMIN_COMMISSION_RATE)),
      createdAt:        b.createdAt,
      paymentReference: b.paymentReference,
    }));

    const totalFares         = entries.reduce((s, e) => s + e.totalFare, 0);
    const totalCommission    = entries.reduce((s, e) => s + e.adminCommission, 0);
    const totalDriverPayouts = entries.reduce((s, e) => s + e.driverPayout, 0);

    const now = new Date();
    const thisMonthFares = list
      .filter((b) => {
        const d = new Date(b.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, b) => s + b.totalAmount, 0);

    return {
      entries,
      summary: {
        totalFares,
        totalCommission,
        totalDriverPayouts,
        commissionRate:       ADMIN_COMMISSION_RATE,
        transactionCount:     entries.length,
        thisMonthRevenue:     thisMonthFares,
        thisMonthCommission:  Math.round(thisMonthFares * ADMIN_COMMISSION_RATE),
      },
    };
  },
});

// ── Audit log query ───────────────────────────────────────────

export const getAuditLogs = query({
  args: {
    resource: v.optional(v.string()),
    limit:    v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    let logs = await ctx.db.query("auditLogs").collect();
    if (args.resource)
      logs = logs.filter((l) => l.resource === args.resource);
    const sorted = logs.sort((a, b) => b.createdAt - a.createdAt);
    return args.limit ? sorted.slice(0, args.limit) : sorted.slice(0, 100);
  },
});
