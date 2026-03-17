/**
 * convex/vehicles.ts — Kitui Travellers Fleet Management
 *
 * Per SRS §2.3 and SDS Business Rules:
 *  - Admin: full CRUD, assign/unassign drivers, log maintenance
 *  - Driver: read own assigned vehicle only
 *  - User: no access
 */
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ── Role helpers ──────────────────────────────────────────────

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

async function requireDriverOrAdmin(ctx: any) {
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

/** Admin: list all vehicles with filters */
export const getAllVehicles = query({
  args: {
    isActive: v.optional(v.boolean()),
    type: v.optional(v.string()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    let vehicles = await ctx.db.query("vehicles").collect();
    if (args.isActive !== undefined)
      vehicles = vehicles.filter((v) => v.isActive === args.isActive);
    if (args.type && args.type !== "all")
      vehicles = vehicles.filter((v) => v.type === args.type);
    if (args.search) {
      const s = args.search.toLowerCase();
      vehicles = vehicles.filter(
        (v) =>
          v.registrationNumber.toLowerCase().includes(s) ||
          v.make.toLowerCase().includes(s) ||
          v.model.toLowerCase().includes(s),
      );
    }
    return vehicles.sort((a, b) => b.createdAt - a.createdAt);
  },
});

/** Admin/Driver: get single vehicle */
export const getVehicle = query({
  args: { vehicleId: v.id("vehicles") },
  handler: async (ctx, args) => {
    await requireDriverOrAdmin(ctx);
    return ctx.db.get(args.vehicleId);
  },
});

/** Driver: get their assigned vehicle */
export const getMyVehicle = query({
  args: {},
  handler: async (ctx) => {
    const { identity } = await requireDriverOrAdmin(ctx);
    const vehicles = await ctx.db
      .query("vehicles")
      .withIndex("by_active", (q: any) => q.eq("isActive", true))
      .collect();
    return vehicles.find((v) => v.assignedDriverId === identity.subject) ?? null;
  },
});

/** Admin: get unassigned active vehicles (for schedule creation) */
export const getAvailableVehicles = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const vehicles = await ctx.db
      .query("vehicles")
      .withIndex("by_active", (q: any) => q.eq("isActive", true))
      .collect();
    return vehicles.filter((v) => !v.assignedDriverId);
  },
});

/** Admin: fleet summary stats */
export const getFleetStats = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const vehicles = await ctx.db.query("vehicles").collect();
    const now = Date.now();
    return {
      total: vehicles.length,
      active: vehicles.filter((v) => v.isActive).length,
      inactive: vehicles.filter((v) => !v.isActive).length,
      assigned: vehicles.filter((v) => v.assignedDriverId).length,
      overdueMaintenance: vehicles.filter(
        (v) => v.nextMaintenanceDate && v.nextMaintenanceDate < now,
      ).length,
      dueSoonMaintenance: vehicles.filter(
        (v) =>
          v.nextMaintenanceDate &&
          v.nextMaintenanceDate >= now &&
          v.nextMaintenanceDate < now + 7 * 86400000,
      ).length,
      byType: {
        bus: vehicles.filter((v) => v.type === "bus").length,
        minibus: vehicles.filter((v) => v.type === "minibus").length,
        matatu: vehicles.filter((v) => v.type === "matatu").length,
        coach: vehicles.filter((v) => v.type === "coach").length,
      },
    };
  },
});

// ── Mutations ─────────────────────────────────────────────────

export const createVehicle = mutation({
  args: {
    registrationNumber: v.string(),
    type: v.union(
      v.literal("bus"), v.literal("minibus"),
      v.literal("matatu"), v.literal("coach"),
    ),
    capacity: v.number(),
    make: v.string(),
    model: v.string(),
    year: v.number(),
    amenities: v.array(v.string()),
    assignedDriverId: v.optional(v.string()),
    nextMaintenanceDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const reg = args.registrationNumber.toUpperCase().trim();
    const existing = await ctx.db
      .query("vehicles")
      .withIndex("by_registrationNumber", (q: any) =>
        q.eq("registrationNumber", reg),
      )
      .first();
    if (existing)
      throw new Error(`Vehicle ${reg} already exists in the fleet`);

    const now = Date.now();
    const vehicleId = await ctx.db.insert("vehicles", {
      registrationNumber: reg,
      type: args.type,
      capacity: args.capacity,
      make: args.make,
      model: args.model,
      year: args.year,
      isActive: true,
      amenities: args.amenities,
      assignedDriverId: args.assignedDriverId,
      nextMaintenanceDate: args.nextMaintenanceDate,
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "vehicle_created",
      resource: "vehicles",
      resourceId: vehicleId,
      details: { registrationNumber: reg, type: args.type },
      createdAt: now,
    });

    return vehicleId;
  },
});

export const updateVehicle = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    registrationNumber: v.optional(v.string()),
    type: v.optional(v.union(
      v.literal("bus"), v.literal("minibus"),
      v.literal("matatu"), v.literal("coach"),
    )),
    capacity: v.optional(v.number()),
    make: v.optional(v.string()),
    model: v.optional(v.string()),
    year: v.optional(v.number()),
    amenities: v.optional(v.array(v.string())),
    isActive: v.optional(v.boolean()),
    nextMaintenanceDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const vehicle = await ctx.db.get(args.vehicleId);
    if (!vehicle) throw new Error("Vehicle not found");

    const { vehicleId, ...updates } = args;
    const patch: Record<string, any> = {};
    for (const [k, v] of Object.entries(updates)) {
      if (v !== undefined) patch[k] = v;
    }
    if (patch.registrationNumber)
      patch.registrationNumber = patch.registrationNumber.toUpperCase().trim();

    await ctx.db.patch(vehicleId, { ...patch, updatedAt: Date.now() });
    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "vehicle_updated",
      resource: "vehicles",
      resourceId: vehicleId,
      details: patch,
      createdAt: Date.now(),
    });
  },
});

export const assignVehicleToDriver = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    driverId: v.string(),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const vehicle = await ctx.db.get(args.vehicleId);
    if (!vehicle) throw new Error("Vehicle not found");

    // Unassign this driver from any previous vehicle
    const prev = await ctx.db
      .query("vehicles")
      .filter((q) => q.eq(q.field("assignedDriverId"), args.driverId))
      .first();
    if (prev && prev._id !== args.vehicleId) {
      await ctx.db.patch(prev._id, {
        assignedDriverId: undefined,
        updatedAt: Date.now(),
      });
    }

    await ctx.db.patch(args.vehicleId, {
      assignedDriverId: args.driverId,
      updatedAt: Date.now(),
    });

    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "vehicle_driver_assigned",
      resource: "vehicles",
      resourceId: args.vehicleId,
      details: { driverId: args.driverId },
      createdAt: Date.now(),
    });
  },
});

export const unassignVehicle = mutation({
  args: { vehicleId: v.id("vehicles") },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    await ctx.db.patch(args.vehicleId, {
      assignedDriverId: undefined,
      updatedAt: Date.now(),
    });
    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "vehicle_driver_unassigned",
      resource: "vehicles",
      resourceId: args.vehicleId,
      createdAt: Date.now(),
    });
  },
});

export const toggleVehicleActive = mutation({
  args: { vehicleId: v.id("vehicles"), isActive: v.boolean() },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    await ctx.db.patch(args.vehicleId, {
      isActive: args.isActive,
      updatedAt: Date.now(),
    });
    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: args.isActive ? "vehicle_activated" : "vehicle_deactivated",
      resource: "vehicles",
      resourceId: args.vehicleId,
      createdAt: Date.now(),
    });
  },
});

export const deleteVehicle = mutation({
  args: { vehicleId: v.id("vehicles") },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const vehicle = await ctx.db.get(args.vehicleId);
    if (!vehicle) throw new Error("Vehicle not found");
    // Guard: cannot delete if active schedules reference this vehicle
    const schedules = await ctx.db
      .query("schedules")
      .filter((q) => q.eq(q.field("vehicleId"), args.vehicleId))
      .collect();
    const active = schedules.filter((s) =>
      ["scheduled", "boarding", "in_transit"].includes(s.status),
    );
    if (active.length > 0)
      throw new Error(
        `Cannot delete: ${active.length} active schedule(s) use this vehicle`,
      );

    await ctx.db.delete(args.vehicleId);
    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "vehicle_deleted",
      resource: "vehicles",
      resourceId: args.vehicleId,
      details: { registrationNumber: vehicle.registrationNumber },
      createdAt: Date.now(),
    });
  },
});

export const logMaintenance = mutation({
  args: {
    vehicleId: v.id("vehicles"),
    lastMaintenanceDate: v.number(),
    nextMaintenanceDate: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    await ctx.db.patch(args.vehicleId, {
      lastMaintenanceDate: args.lastMaintenanceDate,
      nextMaintenanceDate: args.nextMaintenanceDate,
      updatedAt: Date.now(),
    });
    await ctx.db.insert("auditLogs", {
      actorId: identity.subject,
      action: "vehicle_maintenance_logged",
      resource: "vehicles",
      resourceId: args.vehicleId,
      details: {
        notes: args.notes,
        lastMaintenanceDate: args.lastMaintenanceDate,
        nextMaintenanceDate: args.nextMaintenanceDate,
      },
      createdAt: Date.now(),
    });
  },
});
