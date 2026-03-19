/**
 * convex/agentSettings.ts
 * Public queries for the AI scheduler agent UI.
 */
import { query } from "./_generated/server";

export const getAISchedulerEnabled = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return false;
    const row = await ctx.db
      .query("systemSettings")
      .withIndex("by_key", (q) => q.eq("key", "ai_scheduler_enabled"))
      .first();
    return (row?.value as boolean) ?? false;
  },
});

export const getLastAgentRun = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const logs = await ctx.db
      .query("auditLogs")
      .withIndex("by_actorId", (q) => q.eq("actorId", "ai_scheduler"))
      .collect();
    if (logs.length === 0) return null;
    return logs.sort((a, b) => b.createdAt - a.createdAt)[0];
  },
});
