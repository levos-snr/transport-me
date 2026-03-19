/**
 * convex/systemSettings.ts — Kitui Travellers System Settings
 *
 * FIX: getAllSettings query now uses soft auth (returns null during the
 *      token-resolving window instead of throwing "Not authenticated").
 *      Mutations still use hard requireAdmin — correct for writes.
 *
 * Admin-controlled configuration:
 *  - commission_rate: number (default 0.15 = 15%)
 *  - maintenance_mode: boolean
 *  - allow_new_registrations: boolean
 *  - booking_code_prefix: string (default "KT")
 *  - support_phone: string
 *  - support_email: string
 */

import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const DEFAULTS: Record<string, any> = {
  commission_rate:            0.15,
  maintenance_mode:           false,
  allow_new_registrations:    true,
  booking_code_prefix:        "KT",
  company_name:               "Kitui Travellers",
  support_phone:              "+254 700 000000",
  support_email:              "support@kuittravellers.co.ke",
  max_passengers_per_booking: 8,
  cancellation_window_hours:  2,
  ai_scheduler_enabled:       false,
};

// ── Auth helpers ──────────────────────────────────────────────

/**
 * Hard check for mutations — always throws on failure.
 * Mutations called without auth are always a bug, not a race.
 */
async function requireAdmin(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
    .first();
  if (!profile || profile.accountType !== "admin")
    throw new Error("Forbidden: admin access required");
  return { identity, profile };
}

/**
 * Soft check for queries — returns null instead of throwing.
 * Prevents the "Not authenticated" error that fires during the brief
 * window between page load and Convex token confirmation.
 */
async function getAdminIdentity(ctx: any) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const profile = await ctx.db
    .query("userProfiles")
    .withIndex("by_userId", (q: any) => q.eq("userId", identity.subject))
    .first();
  if (!profile || profile.accountType !== "admin") return null;
  return { identity, profile };
}

// ── Queries ───────────────────────────────────────────────────

export const getAllSettings = query({
  args: {},
  handler: async (ctx) => {
    // Soft check — return null during auth race, page re-runs when token resolves
    const auth = await getAdminIdentity(ctx);
    if (!auth) return null;

    const stored = await ctx.db.query("systemSettings").collect();
    const map: Record<string, any> = { ...DEFAULTS };
    for (const s of stored) map[s.key] = s.value;
    return map;
  },
});

export const getSetting = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    // Public — no auth needed, used by booking flow and middleware
    const row = await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q: any) => q.eq("key", args.key))
      .first();
    return row?.value ?? DEFAULTS[args.key] ?? null;
  },
});

// ── Mutations ─────────────────────────────────────────────────

export const updateSetting = mutation({
  args: {
    key:         v.string(),
    value:       v.any(),
    description: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const existing = await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q: any) => q.eq("key", args.key))
      .first();

    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, {
        value:       args.value,
        description: args.description,
        updatedBy:   identity.subject,
        updatedAt:   now,
      });
    } else {
      await ctx.db.insert("systemSettings", {
        key:         args.key,
        value:       args.value,
        description: args.description,
        updatedBy:   identity.subject,
        updatedAt:   now,
      });
    }

    await ctx.db.insert("auditLogs", {
      actorId:  identity.subject,
      action:   "setting_updated",
      resource: "systemSettings",
      details:  { key: args.key, value: args.value },
      createdAt: now,
    });
  },
});

export const bulkUpdateSettings = mutation({
  args: {
    settings: v.array(v.object({ key: v.string(), value: v.any() })),
  },
  handler: async (ctx, args) => {
    const { identity } = await requireAdmin(ctx);
    const now = Date.now();

    for (const { key, value } of args.settings) {
      const existing = await ctx.db
        .query("systemSettings")
        .withIndex("by_key", (q: any) => q.eq("key", key))
        .first();
      if (existing) {
        await ctx.db.patch(existing._id, {
          value,
          updatedBy: identity.subject,
          updatedAt: now,
        });
      } else {
        await ctx.db.insert("systemSettings", {
          key,
          value,
          updatedBy: identity.subject,
          updatedAt: now,
        });
      }
    }

    await ctx.db.insert("auditLogs", {
      actorId:  identity.subject,
      action:   "settings_bulk_updated",
      resource: "systemSettings",
      details:  { keys: args.settings.map((s) => s.key) },
      createdAt: now,
    });
  },
});
