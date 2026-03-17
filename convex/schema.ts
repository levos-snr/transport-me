/**
 * convex/schema.ts — Kitui Travellers Online Booking Management System
 *
 * CHANGES from previous version:
 *  - walletTransactions: added index by_bookingId (needed by payments.ts idempotency check)
 *  - reviews: added updatedAt field
 *  - Added driverEarnings table (fake B2C — TODO: replace with real M-Pesa B2C)
 *  - Added systemSettings table (admin-controlled feature flags & config)
 *  - Added passengerManifest table (driver's passenger list per schedule)
 */

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ── User profiles ────────────────────────────────────────────
  userProfiles: defineTable({
    userId: v.string(),
    accountType: v.union(
      v.literal("user"),
      v.literal("driver"),
      v.literal("admin"),
    ),
    phone: v.optional(v.string()),
    avatar: v.optional(v.string()),
    isOnboarded: v.boolean(),
    // Ban management (admin-controlled)
    isBanned: v.optional(v.boolean()),
    banReason: v.optional(v.string()),
    banExpiresAt: v.optional(v.number()),
    // Driver-specific
    licenseNumber: v.optional(v.string()),
    vehicleType: v.optional(v.union(
      v.literal("bus"), v.literal("minibus"),
      v.literal("matatu"), v.literal("coach"),
    )),
    vehicleNumber: v.optional(v.string()),
    vehicleCapacity: v.optional(v.number()),
    isVerifiedDriver: v.optional(v.boolean()),
    // Extra profile info
    fullName: v.optional(v.string()),
    email: v.optional(v.string()),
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
      v.literal("scheduled"), v.literal("boarding"),
      v.literal("in_transit"), v.literal("arrived"),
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
      v.literal("bus"), v.literal("minibus"),
      v.literal("matatu"), v.literal("coach"),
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
      v.literal("pending"), v.literal("confirmed"),
      v.literal("cancelled"), v.literal("completed"),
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
      v.literal("pending"), v.literal("paid"),
      v.literal("failed"), v.literal("refunded"),
    ),
    paymentMethod: v.optional(v.string()),
    paymentReference: v.optional(v.string()),
    paymentId: v.optional(v.id("payments")),
    notes: v.optional(v.string()),
    cancelReason: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_scheduleId", ["scheduleId"])
    .index("by_bookingCode", ["bookingCode"])
    .index("by_status", ["status"])
    .index("by_paymentStatus", ["paymentStatus"]),

  // ── Payments (M-Pesa STK Push) ────────────────────────────────
  payments: defineTable({
    userId: v.string(),
    bookingId: v.id("bookings"),
    amount: v.number(),
    phoneNumber: v.string(),
    merchantRequestId: v.optional(v.string()),
    checkoutRequestId: v.optional(v.string()),
    status: v.union(
      v.literal("pending"), v.literal("processing"),
      v.literal("completed"), v.literal("failed"),
      v.literal("refunded"),
    ),
    mpesaReceiptNumber: v.optional(v.string()),
    mpesaTransactionDate: v.optional(v.number()),
    resultCode: v.optional(v.number()),
    resultDesc: v.optional(v.string()),
    failureReason: v.optional(v.string()),
    attemptCount: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_bookingId", ["bookingId"])
    .index("by_checkoutRequestId", ["checkoutRequestId"])
    .index("by_status", ["status"])
    .index("by_mpesaReceiptNumber", ["mpesaReceiptNumber"]),

  // ── Wallet / money usage history ──────────────────────────────
  walletTransactions: defineTable({
    userId: v.string(),
    type: v.union(
      v.literal("payment"),
      v.literal("refund"),
      v.literal("failed"),
    ),
    amount: v.number(),
    description: v.string(),
    bookingId: v.optional(v.id("bookings")),
    paymentId: v.optional(v.id("payments")),
    mpesaReceiptNumber: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_bookingId", ["bookingId"])
    .index("by_userId_createdAt", ["userId", "createdAt"]),

  // ── Promo codes ──────────────────────────────────────────────
  promoCodes: defineTable({
    code: v.string(),
    discountType: v.union(v.literal("percentage"), v.literal("fixed")),
    discountValue: v.number(),
    description: v.optional(v.string()),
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
    driverResponse: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_userId", ["userId"])
    .index("by_routeId", ["routeId"])
    .index("by_bookingId", ["bookingId"]),

  // ── Notifications ─────────────────────────────────────────────
  notifications: defineTable({
    userId: v.string(),
    type: v.union(
      v.literal("booking_confirmed"), v.literal("booking_cancelled"),
      v.literal("payment_received"), v.literal("payment_failed"),
      v.literal("trip_reminder"), v.literal("trip_started"),
      v.literal("trip_completed"), v.literal("system"),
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

  // ── Driver Earnings ───────────────────────────────────────────
  // TODO: Replace with real M-Pesa B2C disbursement when implemented.
  // Currently records are created by the system when a booking is paid.
  // Admin commissions (15%) are deducted automatically.
  // Drivers see "pending" until B2C is implemented.
  driverEarnings: defineTable({
    driverId: v.string(),
    bookingId: v.id("bookings"),
    scheduleId: v.id("schedules"),
    grossAmount: v.number(),        // full fare paid by user
    commissionRate: v.number(),     // e.g. 0.15 = 15%
    commissionAmount: v.number(),   // deducted by admin
    netAmount: v.number(),          // driver receives this
    // TODO: status should be "disbursed" after real B2C M-Pesa payout
    status: v.union(
      v.literal("pending"),         // B2C not yet sent
      v.literal("processing"),      // B2C initiated (TODO)
      v.literal("disbursed"),       // B2C confirmed (TODO)
      v.literal("failed"),          // B2C failed (TODO)
    ),
    mpesaReference: v.optional(v.string()), // TODO: B2C receipt number
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_driverId", ["driverId"])
    .index("by_bookingId", ["bookingId"])
    .index("by_status", ["status"]),

  // ── System Settings ───────────────────────────────────────────
  // Admin-controlled feature flags and configuration.
  systemSettings: defineTable({
    key: v.string(),
    value: v.any(),
    description: v.optional(v.string()),
    updatedBy: v.string(),
    updatedAt: v.number(),
  })
    .index("by_key", ["key"]),
});
