/**
 * convex/notifications.ts
 *
 * All queries + mutations for the user notification system.
 * Runs in the default Convex edge runtime (no Node.js APIs).
 */

import { internalMutation, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// ── Queries ───────────────────────────────────────────────────

/** All notifications for the current user, newest first */
export const getMyNotifications = query({
  args: {
    limit:      v.optional(v.number()),
    unreadOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    let notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();

    notifications = notifications.sort((a, b) => b.createdAt - a.createdAt);

    if (args.unreadOnly) {
      notifications = notifications.filter((n) => !n.isRead);
    }

    if (args.limit) {
      notifications = notifications.slice(0, args.limit);
    }

    return notifications;
  },
});

/** Unread notification count — used by the sidebar bell badge */
export const getUnreadCount = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) return 0;

    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("isRead"), false))
      .collect();

    return unread.length;
  },
});

// ── Mutations ─────────────────────────────────────────────────

/** Mark one notification as read */
export const markAsRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const n = await ctx.db.get(args.notificationId);
    if (!n || n.userId !== user._id) throw new Error("Not found");

    await ctx.db.patch(args.notificationId, { isRead: true });
  },
});

/** Mark every notification as read */
export const markAllAsRead = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("isRead"), false))
      .collect();

    await Promise.all(unread.map((n) => ctx.db.patch(n._id, { isRead: true })));
    return { count: unread.length };
  },
});

/** Delete a single notification */
export const deleteNotification = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const n = await ctx.db.get(args.notificationId);
    if (!n || n.userId !== user._id) throw new Error("Not found");

    await ctx.db.delete(args.notificationId);
  },
});

/** Delete ALL notifications for the current user */
export const clearAllNotifications = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const all = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();

    await Promise.all(all.map((n) => ctx.db.delete(n._id)));
    return { count: all.length };
  },
});

// ── Internal mutation (called by payments.ts callback) ───────

/** Create a notification from server-side code (e.g. after M-Pesa callback) */
export const createNotification = internalMutation({
  args: {
    userId:    v.string(),
    type:      v.string(),
    title:     v.string(),
    message:   v.string(),
    data:      v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("notifications", {
      userId:    args.userId,
      type:      args.type,
      title:     args.title,
      message:   args.message,
      isRead:    false,
      data:      args.data,
      createdAt: Date.now(),
    });
  },
});
