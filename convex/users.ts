import { v } from "convex/values";
import { query, mutation, internalMutation } from "./_generated/server";

// Get user by Clerk ID
export const getByClerkId = query({
  args: { clerkUserId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerk_user", (q) => q.eq("clerkUserId", args.clerkUserId))
      .first();
  },
});

// Create or update user (called from webhook - internal)
export const createOrUpdate = internalMutation({
  args: {
    clerkUserId: v.string(),
    fullName: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    role: v.optional(v.union(v.literal("user"), v.literal("staff"), v.literal("admin"))),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_user", (q) => q.eq("clerkUserId", args.clerkUserId))
      .first();
    
    if (existing) {
      await ctx.db.patch(existing._id, {
        fullName: args.fullName,
        email: args.email,
        phone: args.phone || existing.phone,
        imageUrl: args.imageUrl || existing.imageUrl,
        role: args.role || existing.role,
        updatedAt: Date.now(),
      });
      return existing._id;
    }
    
    return await ctx.db.insert("users", {
      clerkUserId: args.clerkUserId,
      fullName: args.fullName,
      email: args.email,
      phone: args.phone || "",
      imageUrl: args.imageUrl || "",
      role: args.role || "user",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

// Delete user by Clerk ID (called from webhook - internal)
export const deleteByClerkId = internalMutation({
  args: {
    clerkUserId: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_user", (q) => q.eq("clerkUserId", args.clerkUserId))
      .first();
    
    if (user) {
      await ctx.db.delete(user._id);
      return user._id;
    }
    return null;
  },
});

// Update user role (admin only)
export const updateRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("staff"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      role: args.role,
    });
    return args.userId;
  },
});

// Get all users by role
export const getByRole = query({
  args: {
    role: v.union(v.literal("user"), v.literal("staff"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", args.role))
      .collect();
  },
});

