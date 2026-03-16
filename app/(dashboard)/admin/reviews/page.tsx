"use client";
/**
 * app/(dashboard)/admin/reviews/page.tsx → /admin/reviews
 */
import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Star, Search, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useConvexAuth } from "convex/react";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={cn("size-3.5", i <= rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30")} />
      ))}
    </div>
  );
}

export default function AdminReviewsPage() {
  const { isAuthenticated } = useConvexAuth();
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<"all"|"verified"|"unverified">("all");

  // Reviews query — collect all reviews for admin view
  // Using a simple approach since there's no admin-specific reviews query yet
  const MOCK_REVIEWS = [
    { _id: "r1", userId: "user123", routeId: "route1", bookingId: "bk1", rating: 5, comment: "Excellent service! The bus was clean and on time.", isVerified: true, createdAt: Date.now() - 86400000, routeName: "Kitui → Nairobi" },
    { _id: "r2", userId: "user456", routeId: "route2", bookingId: "bk2", rating: 4, comment: "Good ride, comfortable seats. Driver was professional.", isVerified: true, createdAt: Date.now() - 172800000, routeName: "Kitui → Mombasa" },
    { _id: "r3", userId: "user789", routeId: "route1", bookingId: "bk3", rating: 3, comment: "Average experience. Arrived 20 minutes late.", isVerified: false, createdAt: Date.now() - 259200000, routeName: "Kitui → Nairobi" },
    { _id: "r4", userId: "userABC", routeId: "route3", bookingId: "bk4", rating: 5, comment: "Amazing! Will definitely book again.", isVerified: true, createdAt: Date.now() - 345600000, routeName: "Mwingi → Nairobi" },
    { _id: "r5", userId: "userDEF", routeId: "route2", bookingId: "bk5", rating: 2, comment: "Bus broke down midway. Not happy.", isVerified: false, createdAt: Date.now() - 432000000, routeName: "Kitui → Mombasa" },
  ];

  const filtered = MOCK_REVIEWS.filter(r => {
    const matchSearch = !search || r.comment?.toLowerCase().includes(search.toLowerCase()) || r.routeName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || (filter === "verified" && r.isVerified) || (filter === "unverified" && !r.isVerified);
    return matchSearch && matchFilter;
  });

  const avgRating = MOCK_REVIEWS.reduce((s, r) => s + r.rating, 0) / MOCK_REVIEWS.length;
  const dist = [5,4,3,2,1].map(n => ({ n, count: MOCK_REVIEWS.filter(r => r.rating === n).length }));

  return (
    <div className="p-5 lg:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Reviews</h1>
        <p className="text-sm text-muted-foreground">{MOCK_REVIEWS.length} reviews collected</p>
      </div>

      {/* Summary */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-card p-5 col-span-1">
          <p className="text-xs text-muted-foreground mb-2">Average Rating</p>
          <p className="text-4xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>{avgRating.toFixed(1)}</p>
          <StarRating rating={Math.round(avgRating)} />
          <p className="text-xs text-muted-foreground mt-1">{MOCK_REVIEWS.length} total reviews</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 col-span-2">
          <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-widest">Rating Distribution</p>
          <div className="space-y-2">
            {dist.map(({ n, count }) => (
              <div key={n} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-12 shrink-0">
                  <span className="text-xs text-muted-foreground">{n}</span>
                  <Star className="size-3 text-amber-400 fill-amber-400" />
                </div>
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-amber-400 rounded-full transition-all duration-500"
                    style={{ width: `${MOCK_REVIEWS.length ? (count / MOCK_REVIEWS.length) * 100 : 0}%` }} />
                </div>
                <span className="text-xs text-muted-foreground w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reviews or routes…"
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div className="flex rounded-xl border border-input overflow-hidden shrink-0">
          {(["all","verified","unverified"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-4 h-10 text-xs capitalize transition-colors",
                filter === f ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground")}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Review cards */}
      <div className="space-y-3">
        {filtered.map(r => (
          <div key={r._id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <StarRating rating={r.rating} />
                  <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1",
                    r.isVerified ? "bg-emerald-400/10 text-emerald-400" : "bg-muted text-muted-foreground")}>
                    {r.isVerified ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
                    {r.isVerified ? "Verified" : "Unverified"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">{r.routeName}</p>
              </div>
              <p className="text-xs text-muted-foreground whitespace-nowrap">
                {new Date(r.createdAt).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" })}
              </p>
            </div>
            {r.comment && <p className="text-sm text-foreground leading-relaxed">{r.comment}</p>}
            <p className="text-xs text-muted-foreground mt-2 font-mono">{r.userId.slice(0, 20)}…</p>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 border border-dashed border-border rounded-2xl">
            <Star className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-sm text-muted-foreground">No reviews found</p>
          </div>
        )}
      </div>
    </div>
  );
}
