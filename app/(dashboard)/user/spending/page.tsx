"use client";

/**
 * app/(dashboard)/user/spending/page.tsx
 * → URL: /user/spending
 */

import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Wallet, TrendingUp, RefreshCw, Ticket, CreditCard,
  Loader2, ArrowUpRight, ArrowDownLeft, XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-KE", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function StatCard({
  label, value, sub, icon: Icon, iconCls,
}: {
  label: string; value: string; sub?: string;
  icon: React.ElementType; iconCls: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3 mb-3">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center", iconCls)}>
          <Icon className="size-4" />
        </div>
      </div>
      <p className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
        {value}
      </p>
      {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

const TXN_CFG = {
  payment: { label: "Payment", icon: ArrowUpRight,  iconCls: "text-emerald-400", bgCls: "bg-emerald-400/10", amtCls: "text-emerald-400", sign: "−" },
  refund:  { label: "Refund",  icon: ArrowDownLeft, iconCls: "text-blue-400",    bgCls: "bg-blue-400/10",    amtCls: "text-blue-400",    sign: "+" },
  failed:  { label: "Failed",  icon: XCircle,       iconCls: "text-muted-foreground", bgCls: "bg-muted",    amtCls: "text-muted-foreground line-through", sign: "" },
} as const;

export default function SpendingPage() {
  const { data: session, isPending } = useSession();

  const summary = useQuery(
    api.payments.getMySpendingSummary,
    isPending || !session?.user ? "skip" : {},
  );
  const transactions = useQuery(
    api.payments.getMyWalletTransactions,
    isPending || !session?.user ? "skip" : {},
  );

  const isLoading = isPending || (!!session?.user && summary === undefined);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  const txns      = transactions ?? [];
  const maxAmount = Math.max(...(summary?.monthlyBreakdown.map((m) => m.amount) ?? [1]), 1);

  return (
    <div className="p-5 lg:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-400">

      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
          My Spending
        </h1>
        <p className="text-sm text-muted-foreground">Your payment history and summary</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Spent"   value={`KES ${(summary?.totalSpent    ?? 0).toLocaleString()}`} sub={`${summary?.transactionCount ?? 0} trips`} icon={Wallet}    iconCls="bg-primary/10 text-primary"        />
        <StatCard label="This Month"    value={`KES ${(summary?.thisMonth     ?? 0).toLocaleString()}`}                                                  icon={TrendingUp} iconCls="bg-emerald-400/10 text-emerald-400" />
        <StatCard label="Refunded"      value={`KES ${(summary?.totalRefunded ?? 0).toLocaleString()}`}                                                  icon={RefreshCw}  iconCls="bg-blue-400/10 text-blue-400"       />
        <StatCard label="Trips Paid"    value={`${summary?.transactionCount ?? 0}`}                                                                      icon={Ticket}     iconCls="bg-amber-400/10 text-amber-400"     />
      </div>

      {/* 6-month bar chart */}
      {summary && summary.monthlyBreakdown.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-bold text-foreground mb-5 text-sm">Spending — Last 6 Months</h2>
          <div className="flex items-end gap-2" style={{ height: "128px" }}>
            {summary.monthlyBreakdown.map((m) => {
              const pct = (m.amount / maxAmount) * 100;
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center justify-end gap-1">
                  {m.amount > 0 && (
                    <p className="text-xs text-primary font-semibold leading-none">
                      {m.amount >= 1000
                        ? `${(m.amount / 1000).toFixed(m.amount % 1000 === 0 ? 0 : 1)}k`
                        : m.amount}
                    </p>
                  )}
                  <div
                    className="w-full bg-primary/70 rounded-t-lg transition-all duration-700 min-h-[4px]"
                    style={{ height: `${Math.max(pct, 4)}%` }}
                  />
                  <p className="text-xs text-muted-foreground">{m.month}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Transaction list */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-bold text-foreground text-sm">Transaction History</h2>
          <CreditCard className="size-4 text-muted-foreground" />
        </div>

        {txns.length === 0 ? (
          <div className="text-center py-12">
            <Wallet className="size-8 text-muted-foreground mx-auto mb-3 opacity-40" />
            <p className="font-semibold text-foreground mb-1">No transactions yet</p>
            <p className="text-sm text-muted-foreground mb-4">Your payment history will appear here.</p>
            <Link href="/user/routes" className="text-xs text-primary hover:underline font-medium">
              Browse routes →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {txns.map((txn) => {
              const type = (txn.type ?? "payment") as keyof typeof TXN_CFG;
              const cfg  = TXN_CFG[type] ?? TXN_CFG.payment;
              const Icon = cfg.icon;
              return (
                <div key={txn._id} className="flex items-center gap-3 px-5 py-4">
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", cfg.bgCls)}>
                    <Icon className={cn("size-4", cfg.iconCls)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {txn.description ?? cfg.label}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span>{formatDate(txn.createdAt)}</span>
                      {txn.mpesaReceiptNumber && (
                        <>
                          <span>·</span>
                          <span className="font-mono text-emerald-400">{txn.mpesaReceiptNumber}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={cn("text-sm font-bold", cfg.amtCls)}>
                      {cfg.sign}KES {txn.amount.toLocaleString()}
                    </p>
                    {txn.bookingId && (
                      <Link href={`/user/bookings/${txn.bookingId}`}
                        className="text-xs text-primary hover:underline">
                        View ticket
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
