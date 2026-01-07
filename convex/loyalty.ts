import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get loyalty points for user
export const getByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const loyalty = await ctx.db
      .query("loyaltyPoints")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();
    
    return loyalty;
  },
});

// Get loyalty transactions
export const getTransactions = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("loyaltyTransactions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Award points
export const awardPoints = mutation({
  args: {
    userId: v.string(),
    points: v.number(),
    description: v.string(),
    relatedBookingId: v.optional(v.id("bookings")),
  },
  handler: async (ctx, args) => {
    let loyalty = await ctx.db
      .query("loyaltyPoints")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (!loyalty) {
      const loyaltyId = await ctx.db.insert("loyaltyPoints", {
        userId: args.userId,
        points: args.points,
        totalEarned: args.points,
        totalRedeemed: 0,
        lastUpdated: Date.now(),
      });
      loyalty = await ctx.db.get(loyaltyId);
    } else {
      await ctx.db.patch(loyalty._id, {
        points: loyalty.points + args.points,
        totalEarned: loyalty.totalEarned + args.points,
        lastUpdated: Date.now(),
      });
      loyalty = await ctx.db.get(loyalty._id);
    }

    // Create transaction record
    await ctx.db.insert("loyaltyTransactions", {
      userId: args.userId,
      type: "earned",
      points: args.points,
      description: args.description,
      relatedBookingId: args.relatedBookingId,
      createdAt: Date.now(),
    });

    return loyalty;
  },
});

// Redeem points
export const redeemPoints = mutation({
  args: {
    userId: v.string(),
    points: v.number(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const loyalty = await ctx.db
      .query("loyaltyPoints")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (!loyalty) {
      throw new Error("No loyalty account found");
    }

    if (loyalty.points < args.points) {
      throw new Error("Insufficient points");
    }

    await ctx.db.patch(loyalty._id, {
      points: loyalty.points - args.points,
      totalRedeemed: loyalty.totalRedeemed + args.points,
      lastUpdated: Date.now(),
    });

    // Create transaction record
    await ctx.db.insert("loyaltyTransactions", {
      userId: args.userId,
      type: "redeemed",
      points: args.points,
      description: args.description,
      createdAt: Date.now(),
    });

    return { success: true, remainingPoints: loyalty.points - args.points };
  },
});
