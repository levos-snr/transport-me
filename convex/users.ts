import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent, createAuth } from "./auth";

// ── Queries ──────────────────────────────────────────────────

/** Get the current user's profile */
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

    // If banned and ban hasn't expired, surface that to the client
    const now = Date.now();
    if (
      profile.isBanned &&
      (profile.banExpiresAt === undefined || profile.banExpiresAt > now)
    ) {
      return {
        ...profile,
        _banned: true,
        banReason: profile.banReason ?? "Violation of terms of service",
      };
    }

    // If a time-limited ban has expired, clear it
    if (profile.isBanned && profile.banExpiresAt && profile.banExpiresAt <= now) {
      await ctx.db.patch(profile._id, {
        isBanned: false,
        banReason: undefined,
        banExpiresAt: undefined,
        updatedAt: now,
      });
    }

    return profile;
  },
});

/** Get any user's profile (admin only) */
export const getUserProfile = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    if (identity.subject !== args.userId) {
      const currentProfile = await ctx.db
        .query("userProfiles")
        .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
        .first();
      if (!currentProfile || currentProfile.accountType !== "admin") {
        throw new Error("Forbidden");
      }
    }

    return ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
  },
});

/** List all user profiles (admin only) */
export const listProfiles = query({
  args: {
    accountType: v.optional(v.union(
      v.literal("user"),
      v.literal("driver"),
      v.literal("admin"),
    )),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const currentProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!currentProfile || currentProfile.accountType !== "admin") {
      throw new Error("Forbidden");
    }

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

/** Create or complete onboarding profile */
export const completeOnboarding = mutation({
  args: {
    accountType: v.union(v.literal("user"), v.literal("driver")),
    phone: v.optional(v.string()),
    licenseNumber: v.optional(v.string()),
    vehicleType: v.optional(v.union(
      v.literal("bus"),
      v.literal("minibus"),
      v.literal("matatu"),
      v.literal("coach"),
    )),
    vehicleNumber: v.optional(v.string()),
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

    if (existing) {
      await ctx.db.patch(existing._id, {
        accountType: args.accountType,
        phone: args.phone,
        licenseNumber: args.licenseNumber,
        vehicleType: args.vehicleType,
        vehicleNumber: args.vehicleNumber,
        vehicleCapacity: args.vehicleCapacity,
        isOnboarded: true,
        isVerifiedDriver: args.accountType === "driver" ? false : undefined,
        updatedAt: now,
      });
      return existing._id;
    }

    return ctx.db.insert("userProfiles", {
      userId: identity.subject,
      accountType: args.accountType,
      phone: args.phone,
      licenseNumber: args.licenseNumber,
      vehicleType: args.vehicleType,
      vehicleNumber: args.vehicleNumber,
      vehicleCapacity: args.vehicleCapacity,
      isOnboarded: true,
      isVerifiedDriver: args.accountType === "driver" ? false : undefined,
      createdAt: now,
      updatedAt: now,
    });
  },
});

/** Update profile details */
export const updateProfile = mutation({
  args: {
    phone: v.optional(v.string()),
    avatar: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!profile) throw new Error("Profile not found");

    await ctx.db.patch(profile._id, { ...args, updatedAt: Date.now() });
  },
});

/** Verify a driver (admin only) */
export const verifyDriver = mutation({
  args: { userId: v.string(), verified: v.boolean() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const adminProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!adminProfile || adminProfile.accountType !== "admin") {
      throw new Error("Forbidden: admin access required");
    }

    const driverProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!driverProfile) throw new Error("Driver profile not found");

    await ctx.db.patch(driverProfile._id, {
      isVerifiedDriver: args.verified,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: args.verified ? "driver_verified" : "driver_unverified",
      resource: "userProfiles",
      resourceId: driverProfile._id,
      createdAt: Date.now(),
    });
  },
});

/** Set account type (admin only) */
export const setAccountType = mutation({
  args: {
    userId: v.string(),
    accountType: v.union(v.literal("user"), v.literal("driver"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const adminProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .first();
    if (!adminProfile || adminProfile.accountType !== "admin") {
      throw new Error("Forbidden: admin access required");
    }

    const targetProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    if (!targetProfile) throw new Error("Profile not found");

    await ctx.db.patch(targetProfile._id, {
      accountType: args.accountType,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "account_type_changed",
      resource: "userProfiles",
      resourceId: targetProfile._id,
      details: { newAccountType: args.accountType },
      createdAt: Date.now(),
    });
  },
});

/** Update user password */
export const updateUserPassword = mutation({
  args: {
    currentPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // Get auth component to call Better Auth's changePassword API
    const { auth, headers } = await authComponent.getAuth(createAuth, ctx);
    
    await auth.api.changePassword({
      body: {
        currentPassword: args.currentPassword,
        newPassword: args.newPassword,
      },
      headers,
    });
  },
});
