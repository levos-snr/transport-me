import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get schedules for a route
export const getByRoute = query({
  args: { routeId: v.id("routes") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("schedules")
      .withIndex("by_route", (q) => q.eq("routeId", args.routeId))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

// Get schedules by route and date
export const getByRouteAndDate = query({
  args: {
    routeId: v.id("routes"),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("schedules")
      .withIndex("by_route_date", (q) => 
        q.eq("routeId", args.routeId).eq("date", args.date)
      )
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();
  },
});

// Get schedule by ID
export const getById = query({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.scheduleId);
  },
});

// Create schedule (staff/admin only)
export const create = mutation({
  args: {
    routeId: v.id("routes"),
    departureTime: v.string(),
    arrivalTime: v.string(),
    totalSeats: v.number(),
    date: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("schedules", {
      ...args,
      availableSeats: args.totalSeats,
      isActive: true,
    });
  },
});

// Update schedule (staff/admin only)
export const update = mutation({
  args: {
    scheduleId: v.id("schedules"),
    departureTime: v.optional(v.string()),
    arrivalTime: v.optional(v.string()),
    totalSeats: v.optional(v.number()),
    availableSeats: v.optional(v.number()),
    date: v.optional(v.string()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { scheduleId, ...updates } = args;
    await ctx.db.patch(scheduleId, updates);
    return scheduleId;
  },
});

// Reserve seats (atomic operation)
export const reserveSeats = mutation({
  args: {
    scheduleId: v.id("schedules"),
    seatCount: v.number(),
  },
  handler: async (ctx, args) => {
    const schedule = await ctx.db.get(args.scheduleId);
    if (!schedule) {
      throw new Error("Schedule not found");
    }
    
    if (schedule.availableSeats < args.seatCount) {
      throw new Error("Not enough seats available");
    }
    
    await ctx.db.patch(args.scheduleId, {
      availableSeats: schedule.availableSeats - args.seatCount,
    });
    
    return { success: true, availableSeats: schedule.availableSeats - args.seatCount };
  },
});

// Release seats (for cancellations)
export const releaseSeats = mutation({
  args: {
    scheduleId: v.id("schedules"),
    seatCount: v.number(),
  },
  handler: async (ctx, args) => {
    const schedule = await ctx.db.get(args.scheduleId);
    if (!schedule) {
      throw new Error("Schedule not found");
    }
    
    await ctx.db.patch(args.scheduleId, {
      availableSeats: Math.min(
        schedule.availableSeats + args.seatCount,
        schedule.totalSeats
      ),
    });
    
    return { success: true };
  },
});

