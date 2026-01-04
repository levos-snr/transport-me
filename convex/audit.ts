import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Create audit log
export const createLog = mutation({
  args: {
    userId: v.string(),
    action: v.string(),
    entityType: v.string(),
    entityId: v.string(),
    details: v.any(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("auditLogs", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

// Get audit logs
export const getLogs = query({
  args: {
    userId: v.optional(v.string()),
    entityType: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query;
    
    if (args.userId) {
      query = ctx.db
        .query("auditLogs")
        .withIndex("by_user", (q) => q.eq("userId", args.userId!));
    } else if (args.entityType) {
      query = ctx.db
        .query("auditLogs")
        .withIndex("by_entity", (q) => q.eq("entityType", args.entityType!));
    } else {
      query = ctx.db.query("auditLogs");
    }
    
    const logs = await query.order("desc").collect();
    
    // Additional filtering if both args are provided
    let filteredLogs = logs;
    if (args.userId && args.entityType) {
      filteredLogs = logs.filter(log => log.entityType === args.entityType);
    }
    
    if (args.limit) {
      return filteredLogs.slice(0, args.limit);
    }
    
    return filteredLogs;
  },
});

