/**
 * convex/schema.ts
 *
 * Added:
 *  - payments table — tracks every M-Pesa STK Push attempt
 *  - walletTransactions table — user's full money history (deposits, trips, refunds)
 *  - Updated bookings to reference paymentId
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

    // Ban management
    isBanned: v.optional(v.boolean()),
    banReason: v.optional(v.string()),
    banExpiresAt: v.optional(v.number()),

    // Driver-specific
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
    // Link to the payments table
    paymentId: v.optional(v.id("payments")),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_scheduleId", ["scheduleId"])
    .index("by_bookingCode", ["bookingCode"])
    .index("by_status", ["status"])
    .index("by_paymentStatus", ["paymentStatus"]),

  // ── Payments (M-Pesa STK Push) ────────────────────────────────
  // One row per STK Push attempt. A booking may have multiple attempts
  // (user cancels and retries, insufficient balance, etc.)
  payments: defineTable({
    userId: v.string(),
    bookingId: v.id("bookings"),

    // Amount charged (KES)
    amount: v.number(),

    // Phone number the STK push was sent to (254XXXXXXXXX)
    phoneNumber: v.string(),

    // Daraja response fields (set immediately after initiating STK push)
    merchantRequestId: v.optional(v.string()),
    checkoutRequestId: v.optional(v.string()),

    // Overall payment state machine
    // pending    → STK Push sent, waiting for user PIN
    // processing → User entered PIN, Daraja is processing
    // completed  → Payment confirmed by callback
    // failed     → User cancelled, wrong PIN, timeout, insufficient funds
    // refunded   → Money returned after booking cancellation
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("refunded"),
    ),

    // Populated by the Daraja callback
    mpesaReceiptNumber: v.optional(v.string()),   // e.g. "QGR7LZJNK1"
    mpesaTransactionDate: v.optional(v.number()),  // ms timestamp
    resultCode: v.optional(v.number()),            // 0 = success
    resultDesc: v.optional(v.string()),

    // Failure tracking
    failureReason: v.optional(v.string()),
    attemptCount: v.number(),                      // how many STK pushes for this booking

    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_bookingId", ["bookingId"])
    .index("by_checkoutRequestId", ["checkoutRequestId"])
    .index("by_status", ["status"])
    .index("by_mpesaReceiptNumber", ["mpesaReceiptNumber"]),

  // ── Wallet / money usage history ──────────────────────────────
  // Every financial event for a user — shown on the "My Spending" page.
  walletTransactions: defineTable({
    userId: v.string(),
    type: v.union(
      v.literal("payment"),      // booking paid
      v.literal("refund"),       // booking cancelled → money back
      v.literal("failed"),       // STK Push failed (no debit)
    ),
    amount: v.number(),           // KES, always positive
    description: v.string(),      // human-readable, e.g. "Kitui → Nairobi · TM-ABC12"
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
      v.literal("payment_failed"),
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
