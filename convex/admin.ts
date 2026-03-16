/**
 * convex/admin.ts
 *
 * All admin-only mutations — ban/unban, role changes, stats queries.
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
