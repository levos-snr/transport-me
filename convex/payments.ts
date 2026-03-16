// PATCH for convex/payments.ts
// Replace getMySpendingSummary and getMyWalletTransactions with these versions.
// 
// FIX: getMySpendingSummary was calling authComponent.getAuthUser(ctx) which
// throws ConvexError: Unauthenticated when the Convex client hasn't yet
// validated the Better Auth JWT (race condition on page load).
//
// Solution: use ctx.auth.getUserIdentity() and return null instead of throwing,
// then guard the query with "skip" on the client side (already done in
// spending/page.tsx via useSession isPending check).

import { query } from "./_generated/server";
import { v } from "convex/values";

export const getMyWalletTransactions = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    // Return empty array instead of throwing — client guards with "skip"
    if (!identity) return [];

    const txns = await ctx.db
      .query("walletTransactions")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .collect();
    const sorted = txns.sort((a, b) => b.createdAt - a.createdAt);
    return args.limit ? sorted.slice(0, args.limit) : sorted;
  },
});

export const getMySpendingSummary = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    // Return null instead of throwing — client guards with "skip"
    if (!identity) return null;

    const txns = await ctx.db
      .query("walletTransactions")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .collect();

    const payments      = txns.filter((t) => t.type === "payment");
    const totalSpent    = payments.reduce((s, t) => s + t.amount, 0);
    const totalRefunded = txns.filter((t) => t.type === "refund").reduce((s, t) => s + t.amount, 0);

    const now = new Date();
    const thisMonth = payments
      .filter((t) => {
        const d = new Date(t.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, t) => s + t.amount, 0);

    const monthlyBreakdown: { month: string; amount: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const start  = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
      const end    = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59).getTime();
      const amount = payments
        .filter((t) => t.createdAt >= start && t.createdAt <= end)
        .reduce((s, t) => s + t.amount, 0);
      monthlyBreakdown.push({ month: d.toLocaleString("en-KE", { month: "short" }), amount });
    }

    return {
      totalSpent,
      totalRefunded,
      netSpent:         totalSpent - totalRefunded,
      thisMonth,
      transactionCount: payments.length,
      monthlyBreakdown,
    };
  },
});
