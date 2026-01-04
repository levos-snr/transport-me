import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get reviews for route
export const getByRoute = query({
  args: { routeId: v.id("routes") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_route", (q) => q.eq("routeId", args.routeId))
      .order("desc")
      .collect();
  },
});

// Get reviews by user
export const getByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Get review by booking
export const getByBooking = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reviews")
      .withIndex("by_booking", (q) => q.eq("bookingId", args.bookingId))
      .first();
  },
});

// Create review
export const create = mutation({
  args: {
    bookingId: v.id("bookings"),
    userId: v.string(),
    routeId: v.id("routes"),
    rating: v.number(),
    comment: v.optional(v.union(v.string(), v.null())),
    driverRating: v.optional(v.union(v.number(), v.null())),
    vehicleRating: v.optional(v.union(v.number(), v.null())),
    serviceRating: v.optional(v.union(v.number(), v.null())),
  },
  handler: async (ctx, args) => {
    // Validate rating
    if (args.rating < 1 || args.rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }
    
    // Check if review already exists
    const existing = await ctx.db
      .query("reviews")
      .withIndex("by_booking", (q) => q.eq("bookingId", args.bookingId))
      .first();
    
    if (existing) {
      throw new Error("Review already exists for this booking");
    }
    
    // Verify booking belongs to user and is completed
    const booking = await ctx.db.get(args.bookingId);
    if (!booking || booking.userId !== args.userId || booking.status !== "completed") {
      throw new Error("Cannot review this booking");
    }
    
    const reviewId = await ctx.db.insert("reviews", {
      ...args,
      isVerified: true,
      createdAt: Date.now(),
    });
    
    // Update booking with rating
    await ctx.db.patch(args.bookingId, {
      rating: args.rating,
      review: args.comment || null,
    });
    
    // Update route average rating
    const routeReviews = await ctx.db
      .query("reviews")
      .withIndex("by_route", (q) => q.eq("routeId", args.routeId))
      .collect();
    
    const avgRating = routeReviews.reduce((sum, r) => sum + r.rating, 0) / routeReviews.length;
    
    await ctx.db.patch(args.routeId, {
      averageRating: Math.round(avgRating * 10) / 10,
    });
    
    return reviewId;
  },
});

// Update review
export const update = mutation({
  args: {
    reviewId: v.id("reviews"),
    rating: v.optional(v.number()),
    comment: v.optional(v.union(v.string(), v.null())),
    driverRating: v.optional(v.union(v.number(), v.null())),
    vehicleRating: v.optional(v.union(v.number(), v.null())),
    serviceRating: v.optional(v.union(v.number(), v.null())),
  },
  handler: async (ctx, args) => {
    const { reviewId, ...updates } = args;
    await ctx.db.patch(reviewId, updates);
    return reviewId;
  },
});

// Delete review
export const remove = mutation({
  args: { reviewId: v.id("reviews") },
  handler: async (ctx, args) => {
    const review = await ctx.db.get(args.reviewId);
    if (!review) {
      throw new Error("Review not found");
    }
    
    await ctx.db.delete(args.reviewId);
    
    // Update route average rating
    const routeReviews = await ctx.db
      .query("reviews")
      .withIndex("by_route", (q) => q.eq("routeId", review.routeId))
      .collect();
    
    if (routeReviews.length > 0) {
      const avgRating = routeReviews.reduce((sum, r) => sum + r.rating, 0) / routeReviews.length;
      await ctx.db.patch(review.routeId, {
        averageRating: Math.round(avgRating * 10) / 10,
      });
    } else {
      await ctx.db.patch(review.routeId, {
        averageRating: undefined,
      });
    }
    
    return { success: true };
  },
});

