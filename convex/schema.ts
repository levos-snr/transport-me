import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  routes: defineTable({
    origin: v.string(),
    destination: v.string(),
    distance: v.number(),
    duration: v.number(),
    fare: v.number(),
    stops: v.array(v.string()),
    amenities: v.array(v.string()),
    isActive: v.boolean(),
    vehicleType: v.optional(v.union(v.literal("matatu"), v.literal("bus"), v.literal("van"))),
    departureLocation: v.optional(v.string()),
    arrivalLocation: v.optional(v.string()),
    averageRating: v.optional(v.number()),
    images: v.optional(v.array(v.string())),
    pickupPoints: v.optional(v.array(v.string())),
    dropOffPoints: v.optional(v.array(v.string())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_origin", ["origin"])
    .index("by_destination", ["destination"])
    .index("by_active", ["isActive"])
    .index("by_vehicle_type", ["vehicleType"]),

  vehicles: defineTable({
    registrationNumber: v.string(),
    vehicleType: v.union(v.literal("matatu"), v.literal("bus"), v.literal("van")),
    capacity: v.number(),
    model: v.string(),
    year: v.number(),
    amenities: v.array(v.string()),
    status: v.union(v.literal("active"), v.literal("maintenance"), v.literal("retired")),
    images: v.array(v.string()),
    lastServiceDate: v.string(),
    nextServiceDate: v.string(),
    createdAt: v.number(),
  })
    .index("by_registration", ["registrationNumber"])
    .index("by_status", ["status"])
    .index("by_type", ["vehicleType"]),

  schedules: defineTable({
    routeId: v.id("routes"),
    vehicleId: v.optional(v.id("vehicles")),
    driverId: v.optional(v.string()),
    departureTime: v.string(),
    arrivalTime: v.string(),
    availableSeats: v.number(),
    totalSeats: v.number(),
    date: v.string(),
    isActive: v.boolean(),
    status: v.optional(v.union(
      v.literal("scheduled"),
      v.literal("departed"),
      v.literal("arrived"),
      v.literal("cancelled")
    )),
    actualDepartureTime: v.optional(v.union(v.string(), v.null())),
    actualArrivalTime: v.optional(v.union(v.string(), v.null())),
    delayReason: v.optional(v.union(v.string(), v.null())),
  })
    .index("by_route", ["routeId"])
    .index("by_date", ["date"])
    .index("by_route_date", ["routeId", "date"])
    .index("by_vehicle", ["vehicleId"])
    .index("by_status", ["status"]),

  bookings: defineTable({
    userId: v.string(),
    routeId: v.id("routes"),
    scheduleId: v.id("schedules"),
    bookingCode: v.string(),
    passengerName: v.string(),
    passengerPhone: v.string(),
    passengerEmail: v.string(),
    seatNumber: v.number(),
    numberOfSeats: v.optional(v.number()),
    passengers: v.optional(v.array(v.object({
      name: v.string(),
      phone: v.string(),
      idNumber: v.optional(v.string()),
    }))),
    travelDate: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("cancelled"),
      v.literal("completed")
    ),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("failed")
    ),
    paymentMethod: v.union(v.string(), v.null()),
    amount: v.number(),
    specialRequests: v.optional(v.union(v.string(), v.null())),
    cancellationReason: v.optional(v.union(v.string(), v.null())),
    refundAmount: v.optional(v.union(v.number(), v.null())),
    refundStatus: v.optional(v.union(
      v.literal("none"),
      v.literal("pending"),
      v.literal("processed")
    )),
    rating: v.optional(v.union(v.number(), v.null())),
    review: v.optional(v.union(v.string(), v.null())),
    promoCode: v.optional(v.string()),
    discountAmount: v.optional(v.number()),
    modificationHistory: v.optional(v.array(v.object({
      modifiedAt: v.number(),
      changes: v.any(),
      modificationFee: v.optional(v.number()),
    }))),
    modificationFee: v.optional(v.number()),
    luggageType: v.optional(v.union(v.literal("standard"), v.literal("extra"), v.null())),
    pickupPoint: v.optional(v.union(v.string(), v.null())),
    dropOffPoint: v.optional(v.union(v.string(), v.null())),
    insuranceIncluded: v.optional(v.boolean()),
    insuranceAmount: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_booking_code", ["bookingCode"])
    .index("by_route", ["routeId"])
    .index("by_schedule", ["scheduleId"])
    .index("by_status", ["status"])
    .index("by_date", ["travelDate"])
    .index("by_payment_status", ["paymentStatus"]),

  payments: defineTable({
    bookingId: v.id("bookings"),
    userId: v.string(),
    amount: v.number(),
    currency: v.string(),
    method: v.union(v.literal("mpesa"), v.literal("card"), v.literal("cash")),
    status: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("refunded")
    ),
    transactionId: v.string(),
    mpesaReceiptNumber: v.optional(v.union(v.string(), v.null())),
    phoneNumber: v.optional(v.union(v.string(), v.null())),
    failureReason: v.optional(v.union(v.string(), v.null())),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
    completedAt: v.optional(v.union(v.number(), v.null())),
  })
    .index("by_booking", ["bookingId"])
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_transaction_id", ["transactionId"]),

  users: defineTable({
    clerkUserId: v.string(),
    role: v.union(v.literal("user"), v.literal("staff"), v.literal("admin")),
    fullName: v.string(),
    phone: v.string(),
    email: v.string(),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_clerk_user", ["clerkUserId"])
    .index("by_role", ["role"]),

  notifications: defineTable({
    userId: v.string(),
    type: v.union(
      v.literal("booking"),
      v.literal("payment"),
      v.literal("cancellation"),
      v.literal("reminder"),
      v.literal("system")
    ),
    title: v.string(),
    message: v.string(),
    isRead: v.boolean(),
    relatedEntityType: v.string(),
    relatedEntityId: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_unread", ["userId", "isRead"])
    .index("by_type", ["type"]),

  savedRoutes: defineTable({
    userId: v.string(),
    routeId: v.id("routes"),
    nickname: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_route", ["routeId"]),

  loyaltyPoints: defineTable({
    userId: v.string(),
    points: v.number(),
    totalEarned: v.number(),
    totalRedeemed: v.number(),
    lastUpdated: v.number(),
  })
    .index("by_user", ["userId"]),

  loyaltyTransactions: defineTable({
    userId: v.string(),
    type: v.union(v.literal("earned"), v.literal("redeemed"), v.literal("expired")),
    points: v.number(),
    description: v.string(),
    relatedBookingId: v.optional(v.id("bookings")),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"]),

  reviews: defineTable({
    bookingId: v.id("bookings"),
    userId: v.string(),
    routeId: v.id("routes"),
    rating: v.number(),
    comment: v.optional(v.union(v.string(), v.null())),
    driverRating: v.optional(v.union(v.number(), v.null())),
    vehicleRating: v.optional(v.union(v.number(), v.null())),
    serviceRating: v.optional(v.union(v.number(), v.null())),
    isVerified: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_booking", ["bookingId"])
    .index("by_user", ["userId"])
    .index("by_route", ["routeId"])
    .index("by_rating", ["rating"]),

  systemSettings: defineTable({
    key: v.string(),
    value: v.any(),
    description: v.string(),
    category: v.string(),
    updatedBy: v.string(),
    updatedAt: v.number(),
  })
    .index("by_key", ["key"])
    .index("by_category", ["category"]),

  promotions: defineTable({
    code: v.string(),
    description: v.string(),
    discountType: v.union(v.literal("percentage"), v.literal("fixed")),
    discountValue: v.number(),
    minimumBookingAmount: v.optional(v.union(v.number(), v.null())),
    maxUsageCount: v.optional(v.union(v.number(), v.null())),
    currentUsageCount: v.number(),
    validFrom: v.string(),
    validUntil: v.string(),
    applicableRoutes: v.optional(v.union(v.array(v.id("routes")), v.null())),
    isActive: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_code", ["code"])
    .index("by_active", ["isActive"])
    .index("by_valid_dates", ["validFrom", "validUntil"]),

  auditLogs: defineTable({
    userId: v.string(),
    action: v.string(),
    entityType: v.string(),
    entityId: v.string(),
    details: v.any(),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_entity", ["entityType", "entityId"])
    .index("by_timestamp", ["timestamp"]),
});
