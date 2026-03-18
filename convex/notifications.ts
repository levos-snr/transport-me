/**
 * convex/notifications.ts — REPLACE EXISTING
 *
 * CRITICAL FIX: The old version used authComponent.getAuthUser(ctx) which
 * returns user._id (a Convex Doc ID), but the notifications table stores
 * userId as identity.subject (a Better Auth string ID). This caused
 * getMyNotifications to return empty results for all users.
 *
 * Fix: switch to ctx.auth.getUserIdentity() consistently.
 */

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

async function requireAuth(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  return identity;
}

// ── Queries ───────────────────────────────────────────────────

export const getMyNotifications = query({
  args: {
    limit:      v.optional(v.number()),
    unreadOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    let notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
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

export const getUnreadCount = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return 0;

    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId_unread", (q) =>
        q.eq("userId", identity.subject).eq("isRead", false),
      )
      .collect();

    return unread.length;
  },
});

// ── Mutations ─────────────────────────────────────────────────

export const markAsRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const identity = await requireAuth(ctx);
    const n = await ctx.db.get(args.notificationId);
    if (!n || n.userId !== identity.subject) throw new Error("Not found");
    await ctx.db.patch(args.notificationId, { isRead: true });
  },
});

export const markAllAsRead = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireAuth(ctx);
    const unread = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .filter((q) => q.eq(q.field("isRead"), false))
      .collect();
    await Promise.all(
      unread.map((n) => ctx.db.patch(n._id, { isRead: true })),
    );
    return { count: unread.length };
  },
});

export const deleteNotification = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const identity = await requireAuth(ctx);
    const n = await ctx.db.get(args.notificationId);
    if (!n || n.userId !== identity.subject) throw new Error("Not found");
    await ctx.db.delete(args.notificationId);
  },
});

export const clearAllNotifications = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireAuth(ctx);
    const all = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .collect();
    await Promise.all(all.map((n) => ctx.db.delete(n._id)));
    return { count: all.length };
  },
});

/** Internal: create a notification (called from other mutations) */
export const createNotification = mutation({
  args: {
    userId:  v.string(),
    type:    v.union(
      v.literal("booking_confirmed"), v.literal("booking_cancelled"),
      v.literal("payment_received"),  v.literal("payment_failed"),
      v.literal("trip_reminder"),     v.literal("trip_started"),
      v.literal("trip_completed"),    v.literal("system"),
    ),
    title:   v.string(),
    message: v.string(),
    data:    v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("notifications", {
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
