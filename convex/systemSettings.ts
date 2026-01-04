import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all settings
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("systemSettings").collect();
  },
});

// Get setting by key
export const getByKey = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();
  },
});

// Get settings by category
export const getByCategory = query({
  args: { category: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("systemSettings")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .collect();
  },
});

// Create or update setting
export const set = mutation({
  args: {
    key: v.string(),
    value: v.any(),
    description: v.string(),
    category: v.string(),
    updatedBy: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();
    
    if (existing) {
      await ctx.db.patch(existing._id, {
        value: args.value,
        description: args.description,
        category: args.category,
        updatedBy: args.updatedBy,
        updatedAt: Date.now(),
      });
      return existing._id;
    }
    
    return await ctx.db.insert("systemSettings", {
      ...args,
      updatedAt: Date.now(),
    });
  },
});

// Delete setting
export const remove = mutation({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    const setting = await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();
    
    if (setting) {
      await ctx.db.delete(setting._id);
      return { success: true };
    }
    
    throw new Error("Setting not found");
  },
});

