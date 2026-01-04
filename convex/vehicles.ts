import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all vehicles
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("vehicles").collect();
  },
});

// Get active vehicles
export const getActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("vehicles")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();
  },
});

// Get vehicle by ID
export const getById = query({
  args: { vehicleId: v.id("vehicles") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.vehicleId);
  },
});

// Create vehicle (staff/admin only)
export const create = mutation({
  args: {
    registrationNumber: v.string(),
    vehicleType: v.union(v.literal("matatu"), v.literal("bus"), v.literal("van")),
    capacity: v.number(),
    model: v.string(),
    year: v.number(),
    amenities: v.array(v.string()),
    images: v.array(v.string()),
    lastServiceDate: v.string(),
    nextServiceDate: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("vehicles", {
      ...args,
      status: "active",
      createdAt: Date.now(),
    });
  },
});

// Update vehicle
export const update = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    registrationNumber: v.optional(v.string()),
    vehicleType: v.optional(v.union(v.literal("matatu"), v.literal("bus"), v.literal("van"))),
    capacity: v.optional(v.number()),
    model: v.optional(v.string()),
    year: v.optional(v.number()),
    amenities: v.optional(v.array(v.string())),
    status: v.optional(v.union(v.literal("active"), v.literal("maintenance"), v.literal("retired"))),
    images: v.optional(v.array(v.string())),
    lastServiceDate: v.optional(v.string()),
    nextServiceDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { vehicleId, ...updates } = args;
    await ctx.db.patch(vehicleId, updates);
    return vehicleId;
  },
});

// Delete vehicle
export const remove = mutation({
  args: { vehicleId: v.id("vehicles") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.vehicleId);
    return { success: true };
  },
});

