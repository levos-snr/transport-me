import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all routes (for staff/admin management - includes inactive)
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("routes").order("desc").collect();
  },
});

// Get all active routes (for public display)
export const getActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("routes")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
  },
});

// Get route by ID
export const getById = query({
  args: { routeId: v.id("routes") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.routeId);
  },
});

// Get routes by origin and destination (active only)
export const getByOriginDestination = query({
  args: {
    origin: v.optional(v.string()),
    destination: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const routes = await ctx.db
      .query("routes")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();
    
    let filtered = routes;
    
    if (args.origin) {
      filtered = filtered.filter((r) => 
        r.origin.toLowerCase().includes(args.origin!.toLowerCase())
      );
    }
    
    if (args.destination) {
      filtered = filtered.filter((r) => 
        r.destination.toLowerCase().includes(args.destination!.toLowerCase())
      );
    }
    
    return filtered;
  },
});

// Create route (staff/admin only)
export const create = mutation({
  args: {
    origin: v.string(),
    destination: v.string(),
    distance: v.number(),
    duration: v.number(),
    fare: v.number(),
    stops: v.array(v.string()),
    amenities: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("routes", {
      ...args,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// Update route (staff/admin only)
export const update = mutation({
  args: {
    routeId: v.id("routes"),
    origin: v.optional(v.string()),
    destination: v.optional(v.string()),
    distance: v.optional(v.number()),
    duration: v.optional(v.number()),
    fare: v.optional(v.number()),
    stops: v.optional(v.array(v.string())),
    amenities: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { routeId, ...updates } = args;
    const existing = await ctx.db.get(routeId);
    if (!existing) {
      throw new Error("Route not found");
    }
    
    await ctx.db.patch(routeId, {
      ...updates,
      updatedAt: Date.now(),
    });
    
    return routeId;
  },
});

// Delete route (admin only)
export const remove = mutation({
  args: { routeId: v.id("routes") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.routeId);
    return { success: true };
  },
});

