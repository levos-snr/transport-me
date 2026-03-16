/**
 * convex/schedules.ts
 * Place at: /home/levos_snr/Dev/transport-me/convex/schedules.ts
 */

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// ── Helper ────────────────────────────────────────────────────

async function requireAdmin(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
    .first();
  if (!profile || profile.accountType !== "admin")
    throw new Error("Forbidden: admin access required");
  return { identity, profile };
}

async function requireAdminOrDriver(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
    .first();
  if (!profile || !["admin", "driver"].includes(profile.accountType))
    throw new Error("Forbidden");
  return { identity, profile };
}

// ── Queries ───────────────────────────────────────────────────

/** Public: bookable schedules for a route (used by booking page) */
export const getSchedulesByRoute = query({
  args: { routeId: v.id("routes") },
  handler: async (ctx, args) => {
    const schedules = await ctx.db
      .query("schedules")
      .withIndex("by_routeId", (q: any) => q.eq("routeId", args.routeId))
      .collect();
    return schedules
      .filter((s: any) => ["scheduled", "boarding"].includes(s.status))
      .sort((a: any, b: any) => a.departureTime.localeCompare(b.departureTime));
  },
});

/** Public: single schedule */
export const getSchedule = query({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => ctx.db.get(args.scheduleId),
});

/** Admin: all schedules with optional filters */
export const getAllSchedules = query({
  args: {
    routeId:  v.optional(v.id("routes")),
    status:   v.optional(v.string()),
    driverId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    let schedules = await ctx.db.query("schedules").collect();
    if (args.routeId)  schedules = schedules.filter((s: any) => s.routeId  === args.routeId);
    if (args.status)   schedules = schedules.filter((s: any) => s.status   === args.status);
    if (args.driverId) schedules = schedules.filter((s: any) => s.driverId === args.driverId);

    // Enrich with route info
    const enriched = await Promise.all(
      schedules.map(async (s: any) => {
        const route = await ctx.db.get(s.routeId);
        return { ...s, route };
      }),
    );
    return enriched.sort(
      (a: any, b: any) => b.createdAt - a.createdAt,
    );
  },
});

/** Driver: their own assigned schedules */
export const getMySchedules = query({
  args: {},
  handler: async (ctx) => {
    const { identity } = await requireAdminOrDriver(ctx);
    const schedules = await ctx.db
      .query("schedules")
      .withIndex("by_driverId", (q: any) => q.eq("driverId", identity.subject))
      .collect();
    const enriched = await Promise.all(
      schedules.map(async (s: any) => {
        const route = await ctx.db.get(s.routeId);
        return { ...s, route };
      }),
    );
    return enriched.sort(
      (a: any, b: any) => a.departureTime.localeCompare(b.departureTime),
    );
  },
});

// ── Mutations ─────────────────────────────────────────────────

/** Admin: create a schedule */
export const createSchedule = mutation({
  args: {
    routeId:       v.id("routes"),
    driverId:      v.optional(v.string()),
    departureTime: v.string(),
    arrivalTime:   v.string(),
    totalSeats:    v.number(),
    status:        v.optional(v.union(
      v.literal("scheduled"),
      v.literal("boarding"),
      v.literal("in_transit"),
      v.literal("arrived"),
      v.literal("cancelled"),
    )),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const now = Date.now();
    return ctx.db.insert("schedules", {
      routeId:        args.routeId,
      driverId:       args.driverId,
      departureTime:  args.departureTime,
      arrivalTime:    args.arrivalTime,
      totalSeats:     args.totalSeats,
      availableSeats: args.totalSeats, // all seats free initially
      status:         args.status ?? "scheduled",
      createdAt:      now,
      updatedAt:      now,
    });
  },
});

/** Admin: update a schedule */
export const updateSchedule = mutation({
  args: {
    scheduleId:    v.id("schedules"),
    driverId:      v.optional(v.string()),
    departureTime: v.optional(v.string()),
    arrivalTime:   v.optional(v.string()),
    totalSeats:    v.optional(v.number()),
    status:        v.optional(v.union(
      v.literal("scheduled"),
      v.literal("boarding"),
      v.literal("in_transit"),
      v.literal("arrived"),
      v.literal("cancelled"),
    )),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { scheduleId, ...fields } = args;
    const patch = Object.fromEntries(
      Object.entries(fields).filter(([, v]) => v !== undefined),
    );
    await ctx.db.patch(scheduleId, { ...patch, updatedAt: Date.now() });
  },
});

/** Admin: delete a schedule */
export const deleteSchedule = mutation({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.scheduleId);
  },
});

/** Driver: update their schedule status */
export const updateMyScheduleStatus = mutation({
  args: {
    scheduleId: v.id("schedules"),
    status: v.union(
      v.literal("scheduled"),
      v.literal("boarding"),
      v.literal("in_transit"),
      v.literal("arrived"),
      v.literal("cancelled"),
    ),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdminOrDriver(ctx);
    const schedule = await ctx.db.get(args.scheduleId);
    if (!schedule) throw new Error("Schedule not found");
    if (schedule.driverId !== identity.subject) throw new Error("Not your schedule");
    await ctx.db.patch(args.scheduleId, {
      status:    args.status,
      updatedAt: Date.now(),
    });
  },
});
