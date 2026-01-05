import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all schedules (staff/admin)
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("schedules").order("desc").collect();
  },
});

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
    vehicleId: v.optional(v.id("vehicles")),
    driverId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // If vehicle is assigned, validate capacity matches
    if (args.vehicleId) {
      const vehicle = await ctx.db.get(args.vehicleId);
      if (vehicle && vehicle.capacity !== args.totalSeats) {
        // Auto-adjust totalSeats to match vehicle capacity
        args.totalSeats = vehicle.capacity;
      }
    }
    
    return await ctx.db.insert("schedules", {
      routeId: args.routeId,
      departureTime: args.departureTime,
      arrivalTime: args.arrivalTime,
      totalSeats: args.totalSeats,
      date: args.date,
      vehicleId: args.vehicleId,
      driverId: args.driverId,
      availableSeats: args.totalSeats,
      isActive: true,
      status: "scheduled",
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
    vehicleId: v.optional(v.union(v.id("vehicles"), v.null())),
    driverId: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, args) => {
    const { scheduleId, ...updates } = args;
    const schedule = await ctx.db.get(scheduleId);
    if (!schedule) {
      throw new Error("Schedule not found");
    }
    
    // If vehicle is being assigned, validate capacity
    if (updates.vehicleId !== undefined && updates.vehicleId !== null) {
      const vehicle = await ctx.db.get(updates.vehicleId);
      if (vehicle) {
        // Auto-adjust totalSeats to match vehicle capacity if not explicitly set
        if (!updates.totalSeats) {
          updates.totalSeats = vehicle.capacity;
        }
        // Ensure availableSeats doesn't exceed new total
        if (schedule.availableSeats > vehicle.capacity) {
          updates.availableSeats = vehicle.capacity;
        }
      }
    }
    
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

// Get occupied seats for a schedule
export const getOccupiedSeats = query({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => {
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_schedule", (q) => q.eq("scheduleId", args.scheduleId))
      .filter((q) => 
        q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "confirmed")
        )
      )
      .collect();
    
    const occupiedSeats: number[] = [];
    bookings.forEach((booking) => {
      if (booking.numberOfSeats && booking.numberOfSeats > 1) {
        for (let i = 0; i < booking.numberOfSeats; i++) {
          occupiedSeats.push(booking.seatNumber + i);
        }
      } else {
        occupiedSeats.push(booking.seatNumber);
      }
    });
    
    return occupiedSeats;
  },
});

// Get available seats count for a schedule
export const getAvailableSeats = query({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => {
    const schedule = await ctx.db.get(args.scheduleId);
    if (!schedule) {
      return { available: 0, total: 0 };
    }

    const occupiedSeats = await ctx.runQuery(api.schedules.getOccupiedSeats, {
      scheduleId: args.scheduleId,
    });

    return {
      available: schedule.availableSeats,
      total: schedule.totalSeats,
      occupied: occupiedSeats.length,
    };
  },
});

// Delete schedule (staff/admin only)
export const remove = mutation({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => {
    const schedule = await ctx.db.get(args.scheduleId);
    if (!schedule) {
      throw new Error("Schedule not found");
    }
    
    // Check if there are any bookings for this schedule
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_schedule", (q) => q.eq("scheduleId", args.scheduleId))
      .filter((q) => 
        q.or(
          q.eq(q.field("status"), "pending"),
          q.eq(q.field("status"), "confirmed")
        )
      )
      .first();
    
    if (bookings) {
      throw new Error("Cannot delete schedule with active bookings");
    }
    
    await ctx.db.delete(args.scheduleId);
    return { success: true };
  },
});

