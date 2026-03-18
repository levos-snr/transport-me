/**
 * convex/users.ts — REPLACE EXISTING
 *
 * CHANGES:
 *  - completeOnboarding: stores fullName + email from identity
 *  - updateProfile: accepts driver fields (licenseNumber, vehicleType etc.)
 *  - Added getUserWithBookings (admin detail view)
 *  - Added broadcastNotification (admin → all users)
 *  - Added deleteMyAccount (self-service GDPR deletion)
 */

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent, createAuth } from "./auth";

// ── Queries ───────────────────────────────────────────────────

export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    if (!profile) return null;

    const now = Date.now();
    if (profile.isBanned && (profile.banExpiresAt === undefined || profile.banExpiresAt > now)) {
      return { ...profile, _banned: true };
    }

    if (profile.isBanned && profile.banExpiresAt && profile.banExpiresAt <= now) {
      await ctx.db.patch(profile._id, {
        isBanned: false, banReason: undefined, banExpiresAt: undefined, updatedAt: now,
      });
    }

    return profile;
  },
});

export const getUserProfile = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    if (identity.subject !== args.userId) {
      const current = await ctx.db
        .query("userProfiles")
        .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
        .first();
      if (!current || current.accountType !== "admin") throw new Error("Forbidden");
    }

    return ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
  },
});

/** Admin: user profile + their booking history + recent payments */
export const getUserWithBookings = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const admin = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!admin || admin.accountType !== "admin") throw new Error("Forbidden");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!profile) return null;

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const totalSpent = bookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((s, b) => s + b.totalAmount, 0);

    return { ...profile, bookings: bookings.sort((a, b) => b.createdAt - a.createdAt).slice(0, 20), totalSpent };
  },
});

export const listProfiles = query({
  args: {
    accountType: v.optional(v.union(
      v.literal("user"), v.literal("driver"), v.literal("admin"),
    )),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const current = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!current || current.accountType !== "admin") throw new Error("Forbidden");

    if (args.accountType) {
      return ctx.db
        .query("userProfiles")
        .withIndex("by_accountType", (q) => q.eq("accountType", args.accountType!))
        .collect();
    }
    return ctx.db.query("userProfiles").collect();
  },
});

// ── Mutations ─────────────────────────────────────────────────

export const completeOnboarding = mutation({
  args: {
    accountType:     v.union(v.literal("user"), v.literal("driver")),
    phone:           v.optional(v.string()),
    licenseNumber:   v.optional(v.string()),
    vehicleType:     v.optional(v.union(
      v.literal("bus"), v.literal("minibus"),
      v.literal("matatu"), v.literal("coach"),
    )),
    vehicleNumber:   v.optional(v.string()),
    vehicleCapacity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const now = Date.now();

    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();

    const data = {
      accountType:     args.accountType,
      phone:           args.phone,
      licenseNumber:   args.licenseNumber,
      vehicleType:     args.vehicleType,
      vehicleNumber:   args.vehicleNumber,
      vehicleCapacity: args.vehicleCapacity,
      isOnboarded:     true,
      isVerifiedDriver: args.accountType === "driver" ? false : undefined,
      // Store name and email from the JWT identity for notifications
      fullName: identity.name ?? undefined,
      email:    identity.email ?? undefined,
      updatedAt: now,
    };

    if (existing) {
      await ctx.db.patch(existing._id, data);
      return existing._id;
    }

    return ctx.db.insert("userProfiles", {
      userId: identity.subject,
      ...data,
      createdAt: now,
    });
  },
});

export const updateProfile = mutation({
  args: {
    phone:           v.optional(v.string()),
    avatar:          v.optional(v.string()),
    // Driver-specific fields also editable by drivers themselves
    licenseNumber:   v.optional(v.string()),
    vehicleType:     v.optional(v.union(
      v.literal("bus"), v.literal("minibus"),
      v.literal("matatu"), v.literal("coach"),
    )),
    vehicleNumber:   v.optional(v.string()),
    vehicleCapacity: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!profile) throw new Error("Profile not found");

    const patch: Record<string, any> = { updatedAt: Date.now() };
    for (const [k, v] of Object.entries(args)) {
      if (v !== undefined) patch[k] = v;
    }
    await ctx.db.patch(profile._id, patch);
  },
});

export const verifyDriver = mutation({
  args: { userId: v.string(), isVerified: v.boolean() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const admin = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!admin || admin.accountType !== "admin") throw new Error("Forbidden");

    const driver = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!driver) throw new Error("Driver profile not found");

    await ctx.db.patch(driver._id, { isVerifiedDriver: args.isVerified, updatedAt: Date.now() });

    await ctx.db.insert("notifications", {
      userId:  args.userId,
      type:    "system",
      title:   args.isVerified ? "Account Verified ✓" : "Verification Removed",
      message: args.isVerified
        ? "Your driver account has been verified by admin. You are now eligible for route assignments."
        : "Your driver verification has been removed. Contact admin for details.",
      isRead:  false,
      createdAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId:    identity.subject,
      action:     args.isVerified ? "driver_verified" : "driver_unverified",
      resource:   "userProfiles",
      resourceId: driver._id,
      createdAt:  Date.now(),
    });
  },
});

export const setAccountType = mutation({
  args: {
    userId:      v.string(),
    accountType: v.union(v.literal("user"), v.literal("driver"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const admin = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!admin || admin.accountType !== "admin") throw new Error("Forbidden");

    const target = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!target) throw new Error("Profile not found");

    await ctx.db.patch(target._id, { accountType: args.accountType, updatedAt: Date.now() });

    await ctx.db.insert("auditLogs", {
      actorId:  identity.subject,
      action:   "account_type_changed",
      resource: "userProfiles",
      resourceId: target._id,
      details:  { newAccountType: args.accountType },
      createdAt: Date.now(),
    });
  },
});

/** Admin: broadcast a system notification to all users or a role */
export const broadcastNotification = mutation({
  args: {
    title:       v.string(),
    message:     v.string(),
    targetRole:  v.optional(v.union(v.literal("user"), v.literal("driver"), v.literal("admin"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const admin = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!admin || admin.accountType !== "admin") throw new Error("Forbidden");

    let targets = await ctx.db.query("userProfiles").collect();
    if (args.targetRole) {
      targets = targets.filter((p) => p.accountType === args.targetRole);
    }

    const now = Date.now();
    for (const target of targets) {
      await ctx.db.insert("notifications", {
        userId:  target.userId,
        type:    "system",
        title:   args.title,
        message: args.message,
        isRead:  false,
        createdAt: now,
      });
    }

    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action:  "broadcast_notification",
      resource: "notifications",
      details:  { title: args.title, targetRole: args.targetRole, count: targets.length },
      createdAt: now,
    });

    return { sent: targets.length };
  },
});

/** User: delete own account (GDPR/Data Protection Act compliance) */
export const deleteMyAccount = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!profile) return { ok: true };

    // Anonymise bookings instead of deleting (for financial records)
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .collect();
    for (const booking of bookings) {
      await ctx.db.patch(booking._id, {
        passengers: booking.passengers.map((p) => ({ ...p, name: "Deleted User", idNumber: undefined })),
        notes: "Account deleted",
      });
    }

    // Delete notifications
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .collect();
    for (const n of notifications) await ctx.db.delete(n._id);

    // Delete reviews
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .collect();
    for (const r of reviews) await ctx.db.delete(r._id);

    // Delete profile
    await ctx.db.delete(profile._id);

    await ctx.db.insert("auditLogs", {
      actorId:  identity.subject,
      action:   "account_self_deleted",
      resource: "userProfiles",
      createdAt: Date.now(),
    });

    return { ok: true };
  },
});

export const updateUserPassword = mutation({
  args: { currentPassword: v.string(), newPassword: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const { auth, headers } = await authComponent.getAuth(createAuth, ctx);
    await auth.api.changePassword({
      body: { currentPassword: args.currentPassword, newPassword: args.newPassword },
      headers,
    });
  },
});
