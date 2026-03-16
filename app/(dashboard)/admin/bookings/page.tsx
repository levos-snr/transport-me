"use client";

/**
 * app/(dashboard)/admin/bookings/page.tsx  → /admin/bookings
 */

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Search, Download, Eye, Ticket, Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed" | "refunded";
type PayStatus     = "pending" | "paid" | "failed" | "refunded";

const STATUS_STYLES: Record<BookingStatus, string> = {
  confirmed: "bg-emerald-400/10 text-emerald-400",
  completed: "bg-blue-400/10 text-blue-400",
  cancelled: "bg-destructive/10 text-destructive",
  pending:   "bg-amber-400/10 text-amber-400",
  refunded:  "bg-muted text-muted-foreground",
};
const PAY_STYLES: Record<PayStatus, string> = {
  paid:     "bg-emerald-400/10 text-emerald-400",
  pending:  "bg-amber-400/10 text-amber-400",
  refunded: "bg-blue-400/10 text-blue-400",
  failed:   "bg-destructive/10 text-destructive",
};

export default function AdminBookingsPage() {
  const profile   = useQuery(api.users.getMyProfile);
  const router    = useRouter();
  const cancelMut = useMutation(api.admin.cancelBookingAdmin);

  const [search,       setSearch]       = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>("all");

  const bookings = useQuery(api.admin.getAllBookingsAdmin, {
    status: statusFilter !== "all" ? (statusFilter as BookingStatus) : undefined,
  });

  React.useEffect(() => {
    if (profile && profile.accountType !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  const filtered = (bookings ?? []).filter((b) => {
    const s = search.toLowerCase();
    return b.bookingCode.toLowerCase().includes(s) || b.userId.toLowerCase().includes(s);
  });

  const totalRevenue = (bookings ?? [])
    .filter((b) => b.paymentStatus === "paid")
    .reduce((s, b) => s + b.totalAmount, 0);

  const handleCancel = async (bookingId: Id<"bookings">) => {
    if (!confirm("Cancel this booking?")) return;
    toast.promise(cancelMut({ bookingId }), {
      loading:  "Cancelling…",
      success:  "Booking cancelled",
      error:    (e) => e instanceof Error ? e.message : "Failed",
    });
  };

  const handleExport = () => {
    toast.info("CSV export", { description: "TODO: Implement CSV download" });
  };

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Bookings</h1>
          <p className="text-sm text-muted-foreground">
            {bookings === undefined ? "Loading…" : `${(bookings ?? []).length} bookings`}
          </p>
        </div>
        <button onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 border border-border rounded-xl text-sm hover:bg-muted transition-colors">
          <Download className="size-4" />Export CSV
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total",     value: bookings === undefined ? "—" : String((bookings ?? []).length),                                     color: "text-foreground"  },
          { label: "Confirmed", value: bookings === undefined ? "—" : String((bookings ?? []).filter((b) => b.status === "confirmed").length), color: "text-emerald-400" },
          { label: "Pending",   value: bookings === undefined ? "—" : String((bookings ?? []).filter((b) => b.status === "pending").length),   color: "text-amber-400"   },
          { label: "Revenue",   value: bookings === undefined ? "—" : `KES ${totalRevenue.toLocaleString()}`,                                  color: "text-primary"     },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4">
            <p className={cn("text-xl font-black", color)} style={{ fontFamily: "var(--font-syne)" }}>{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by booking code or user ID…"
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>
        <div className="flex rounded-xl border border-input overflow-hidden shrink-0">
          {["all", "confirmed", "pending", "completed", "cancelled"].map((f) => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={cn("px-3 h-10 text-xs capitalize transition-colors",
                statusFilter === f ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground")}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {bookings === undefined ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="size-6 text-primary animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {["Code", "Passengers", "Amount", "Discount", "Status", "Payment", "Date", "Actions"].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b._id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs text-muted-foreground">{b.bookingCode}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div>
                        <span className="text-sm font-medium text-foreground">{b.passengers.length}</span>
                        {b.passengers[0]?.name && (
                          <p className="text-xs text-muted-foreground truncate max-w-[100px]">{b.passengers[0].name}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-sm font-semibold text-foreground whitespace-nowrap">KES {b.totalAmount.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      {b.discountAmount ? (
                        <span className="text-xs text-emerald-400">−{b.discountAmount.toLocaleString()}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize", STATUS_STYLES[b.status as BookingStatus])}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize", PAY_STYLES[b.paymentStatus as PayStatus])}>
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(b.createdAt).toLocaleDateString("en-KE", { month: "short", day: "numeric" })}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {(b.status === "confirmed" || b.status === "pending") && (
                        <button
                          onClick={() => handleCancel(b._id)}
                          className="p-1.5 rounded-lg text-destructive hover:bg-destructive/10 transition-colors"
                          title="Cancel booking"
                        >
                          <XCircle className="size-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <Ticket className="size-7 text-muted-foreground mx-auto mb-2 opacity-50" />
                <p className="text-sm text-muted-foreground">No bookings found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
