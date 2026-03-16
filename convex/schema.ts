/**
 * convex/schema.ts
 *
 * Changes from previous version:
 * - userProfiles gains isBanned, banReason, banExpiresAt
 *   (replaces the Better Auth admin plugin's ban fields)
 * Everything else unchanged.
 */

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ── User profiles ────────────────────────────────────────────
  userProfiles: defineTable({
    userId: v.string(),          // Better Auth user id
    accountType: v.union(
      v.literal("user"),
      v.literal("driver"),
      v.literal("admin"),
    ),
    phone: v.optional(v.string()),
    avatar: v.optional(v.string()),
    isOnboarded: v.boolean(),

    // ── Ban management (replaces Better Auth admin plugin) ──────
    isBanned: v.optional(v.boolean()),
    banReason: v.optional(v.string()),
    banExpiresAt: v.optional(v.number()), // timestamp ms, null = permanent

    // ── Driver-specific ─────────────────────────────────────────
    licenseNumber: v.optional(v.string()),
    vehicleType: v.optional(v.union(
      v.literal("bus"),
      v.literal("minibus"),
      v.literal("matatu"),
      v.literal("coach"),
    )),
    vehicleNumber: v.optional(v.string()),
    vehicleCapacity: v.optional(v.number()),
    isVerifiedDriver: v.optional(v.boolean()),

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_accountType", ["accountType"])
    .index("by_banned", ["isBanned"]),

  // ── Routes ───────────────────────────────────────────────────
  routes: defineTable({
    name: v.string(),
    origin: v.string(),
    destination: v.string(),
    stops: v.array(v.string()),
    distanceKm: v.number(),
    durationMinutes: v.number(),
    basePrice: v.number(),
    vehicleType: v.string(),
    amenities: v.array(v.string()),
    isActive: v.boolean(),
    createdBy: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_origin", ["origin"])
    .index("by_destination", ["destination"])
    .index("by_active", ["isActive"]),

  // ── Schedules ────────────────────────────────────────────────
  schedules: defineTable({
    routeId: v.id("routes"),
    driverId: v.optional(v.string()),
    vehicleId: v.optional(v.id("vehicles")),
    departureTime: v.string(),
    arrivalTime: v.string(),
    totalSeats: v.number(),
    availableSeats: v.number(),
    status: v.union(
      v.literal("scheduled"),
      v.literal("boarding"),
      v.literal("in_transit"),
      v.literal("arrived"),
      v.literal("cancelled"),
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_routeId", ["routeId"])
    .index("by_driverId", ["driverId"])
    .index("by_status", ["status"]),

  // ── Vehicles ─────────────────────────────────────────────────
  vehicles: defineTable({
    registrationNumber: v.string(),
    type: v.union(
      v.literal("bus"),
      v.literal("minibus"),
      v.literal("matatu"),
      v.literal("coach"),
    ),
    capacity: v.number(),
    make: v.string(),
    model: v.string(),
    year: v.number(),
    isActive: v.boolean(),
    amenities: v.array(v.string()),
    assignedDriverId: v.optional(v.string()),
    lastMaintenanceDate: v.optional(v.number()),
    nextMaintenanceDate: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_registrationNumber", ["registrationNumber"])
    .index("by_type", ["type"])
    .index("by_active", ["isActive"]),

  // ── Bookings ─────────────────────────────────────────────────
  bookings: defineTable({
    userId: v.string(),
    scheduleId: v.id("schedules"),
    bookingCode: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("completed"),
      v.literal("refunded"),
    ),
    passengers: v.array(v.object({
      name: v.string(),
      idNumber: v.optional(v.string()),
      seatNumber: v.optional(v.string()),
    })),
    totalAmount: v.number(),
    promoCode: v.optional(v.string()),
    discountAmount: v.optional(v.number()),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed"),
      v.literal("refunded"),
    ),
    paymentMethod: v.optional(v.string()),
    paymentReference: v.optional(v.string()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_scheduleId", ["scheduleId"])
    .index("by_bookingCode", ["bookingCode"])
    .index("by_status", ["status"])
    .index("by_paymentStatus", ["paymentStatus"]),

  // ── Promo codes ──────────────────────────────────────────────
  promoCodes: defineTable({
    code: v.string(),
    discountType: v.union(v.literal("percentage"), v.literal("fixed")),
    discountValue: v.number(),
    maxUses: v.optional(v.number()),
    usedCount: v.number(),
    expiresAt: v.optional(v.number()),
    isActive: v.boolean(),
    createdBy: v.string(),
    createdAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_active", ["isActive"]),

  // ── Reviews ──────────────────────────────────────────────────
  reviews: defineTable({
    userId: v.string(),
    bookingId: v.id("bookings"),
    routeId: v.id("routes"),
    rating: v.number(),
    comment: v.optional(v.string()),
    isVerified: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_routeId", ["routeId"])
    .index("by_bookingId", ["bookingId"]),

  // ── Notifications ─────────────────────────────────────────────
  notifications: defineTable({
    userId: v.string(),
    type: v.union(
      v.literal("booking_confirmed"),
      v.literal("booking_cancelled"),
      v.literal("payment_received"),
      v.literal("trip_reminder"),
      v.literal("trip_started"),
      v.literal("trip_completed"),
      v.literal("system"),
    ),
    title: v.string(),
    message: v.string(),
    isRead: v.boolean(),
    data: v.optional(v.any()),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_unread", ["userId", "isRead"]),

  // ── Audit logs ────────────────────────────────────────────────
  auditLogs: defineTable({
    actorId: v.string(),
    action: v.string(),
    resource: v.string(),
    resourceId: v.optional(v.string()),
    details: v.optional(v.any()),
    ipAddress: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_actorId", ["actorId"])
    .index("by_resource", ["resource"]),
});
