import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all active promotions
export const getActive = query({
  args: {},
  handler: async (ctx) => {
    const now = new Date().toISOString().split("T")[0];
    return await ctx.db
      .query("promotions")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect()
      .then((promos) => 
        promos.filter(
          (p) => p.validFrom <= now && p.validUntil >= now
        )
      );
  },
});

// Get promotion by code
export const getByCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("promotions")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();
  },
});

// Validate promotion code
export const validate = query({
  args: {
    code: v.string(),
    routeId: v.optional(v.id("routes")),
    amount: v.number(),
  },
  handler: async (ctx, args) => {
    const promo = await ctx.db
      .query("promotions")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();
    
    if (!promo || !promo.isActive) {
      return { valid: false, reason: "Promotion code not found or inactive" };
    }
    
    const now = new Date().toISOString().split("T")[0];
    if (promo.validFrom > now || promo.validUntil < now) {
      return { valid: false, reason: "Promotion code has expired" };
    }
    
    if (promo.maxUsageCount && promo.currentUsageCount >= promo.maxUsageCount) {
      return { valid: false, reason: "Promotion code usage limit reached" };
    }
    
    if (promo.minimumBookingAmount && args.amount < promo.minimumBookingAmount) {
      return { 
        valid: false, 
        reason: `Minimum booking amount of KES ${promo.minimumBookingAmount} required` 
      };
    }
    
    if (promo.applicableRoutes && args.routeId) {
      const isApplicable = promo.applicableRoutes.some((id) => id === args.routeId);
      if (!isApplicable) {
        return { valid: false, reason: "Promotion code not applicable for this route" };
      }
    }
    
    // Calculate discount
    let discount = 0;
    if (promo.discountType === "percentage") {
      discount = (args.amount * promo.discountValue) / 100;
    } else {
      discount = promo.discountValue;
    }
    
    return {
      valid: true,
      discount,
      finalAmount: Math.max(0, args.amount - discount),
      promotion: promo,
    };
  },
});

// Create promotion (admin only)
export const create = mutation({
  args: {
    code: v.string(),
    description: v.string(),
    discountType: v.union(v.literal("percentage"), v.literal("fixed")),
    discountValue: v.number(),
    minimumBookingAmount: v.optional(v.union(v.number(), v.null())),
    maxUsageCount: v.optional(v.union(v.number(), v.null())),
    validFrom: v.string(),
    validUntil: v.string(),
    applicableRoutes: v.optional(v.union(v.array(v.id("routes")), v.null())),
  },
  handler: async (ctx, args) => {
    // Check if code already exists
    const existing = await ctx.db
      .query("promotions")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();
    
    if (existing) {
      throw new Error("Promotion code already exists");
    }
    
    return await ctx.db.insert("promotions", {
      ...args,
      code: args.code.toUpperCase(),
      currentUsageCount: 0,
      isActive: true,
      createdAt: Date.now(),
    });
  },
});

// Update promotion
export const update = mutation({
  args: {
    promotionId: v.id("promotions"),
    description: v.optional(v.string()),
    discountValue: v.optional(v.number()),
    minimumBookingAmount: v.optional(v.union(v.number(), v.null())),
    maxUsageCount: v.optional(v.union(v.number(), v.null())),
    validFrom: v.optional(v.string()),
    validUntil: v.optional(v.string()),
    applicableRoutes: v.optional(v.union(v.array(v.id("routes")), v.null())),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { promotionId, ...updates } = args;
    await ctx.db.patch(promotionId, updates);
    return promotionId;
  },
});

// Increment usage count
export const incrementUsage = mutation({
  args: { promotionId: v.id("promotions") },
  handler: async (ctx, args) => {
    const promo = await ctx.db.get(args.promotionId);
    if (!promo) {
      throw new Error("Promotion not found");
    }
    
    await ctx.db.patch(args.promotionId, {
      currentUsageCount: promo.currentUsageCount + 1,
    });
    
    return { success: true };
  },
});

