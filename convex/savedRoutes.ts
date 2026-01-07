import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get saved routes for user
export const getByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const savedRoutes = await ctx.db
      .query("savedRoutes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();

    // Fetch route details for each saved route
    const routesWithDetails = await Promise.all(
      savedRoutes.map(async (saved) => {
        const route = await ctx.db.get(saved.routeId);
        return {
          ...saved,
          route,
        };
      })
    );

    return routesWithDetails.filter((item) => item.route !== null);
  },
});

// Save a route
export const save = mutation({
  args: {
    userId: v.string(),
    routeId: v.id("routes"),
    nickname: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if already saved
    const existing = await ctx.db
      .query("savedRoutes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("routeId"), args.routeId))
      .first();

    if (existing) {
      // Update nickname if provided
      if (args.nickname) {
        await ctx.db.patch(existing._id, { nickname: args.nickname });
        return existing._id;
      }
      return existing._id;
    }

    return await ctx.db.insert("savedRoutes", {
      userId: args.userId,
      routeId: args.routeId,
      nickname: args.nickname,
      createdAt: Date.now(),
    });
  },
});

// Remove saved route
export const remove = mutation({
  args: { 
    userId: v.string(),
    routeId: v.id("routes"),
  },
  handler: async (ctx, args) => {
    const saved = await ctx.db
      .query("savedRoutes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("routeId"), args.routeId))
      .first();

    if (saved) {
      await ctx.db.delete(saved._id);
    }
    return { success: true };
  },
});

// Check if route is saved
export const isSaved = query({
  args: {
    userId: v.string(),
    routeId: v.id("routes"),
  },
  handler: async (ctx, args) => {
    const saved = await ctx.db
      .query("savedRoutes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("routeId"), args.routeId))
      .first();

    return saved !== null;
  },
});

