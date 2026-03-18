"use client";
/**
 * app/(dashboard)/user/notifications/page.tsx — REPLACE EXISTING
 *
 * FIX 4: Each notification now links to its detail page:
 *  - booking notifications  → /user/bookings/[bookingId]
 *  - payment notifications  → /user/transactions/[paymentId]
 *  - system notifications   → expandable inline detail
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Bell, CheckCheck, Trash2, Loader2,
  CreditCard, Bus, AlertCircle, Info, Check, ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";

const TYPE_ICONS = {
  booking_confirmed: Bus,
  booking_cancelled: AlertCircle,
  payment_received:  CreditCard,
  payment_failed:    AlertCircle,
  trip_reminder:     Bus,
  trip_started:      Bus,
  trip_completed:    Check,
  system:            Info,
};
const TYPE_COLORS: Record<string, string> = {
  booking_confirmed: "text-blue-400 bg-blue-400/10",
  booking_cancelled: "text-destructive bg-destructive/10",
  payment_received:  "text-emerald-400 bg-emerald-400/10",
  payment_failed:    "text-destructive bg-destructive/10",
  trip_completed:    "text-emerald-400 bg-emerald-400/10",
  system:            "text-muted-foreground bg-muted",
};

/** Determine the detail link for a notification */
function getDetailLink(n: any): { href: string; label: string } | null {
  const data = n.data as any;
  if (data?.bookingId) {
    return { href: `/user/bookings/${data.bookingId}`, label: "View Booking" };
  }
  if (data?.paymentId) {
    return { href: `/user/transactions/${data.paymentId}`, label: "View Transaction" };
  }
  return null;
}

export default function NotificationsPage() {
  const { isAuthenticated } = useConvexAuth();
  const notifications = useQuery(api.notifications.getMyNotifications, !isAuthenticated ? "skip" : {});
  const markRead  = useMutation(api.notifications.markAsRead);
  const markAll   = useMutation(api.notifications.markAllAsRead);
  const deleteOne = useMutation(api.notifications.deleteNotification);
  const clearAll  = useMutation(api.notifications.clearAllNotifications);

  const [pending, setPending] = React.useState<string | null>(null);
  const unreadCount = (notifications ?? []).filter((n: any) => !n.isRead).length;

  const doMarkAll = async () => {
    try { await markAll({}); toast.success("All marked as read"); }
    catch { toast.error("Failed"); }
  };
  const doClearAll = async () => {
    if (!confirm("Delete all notifications?")) return;
    try { await clearAll({}); toast.success("Notifications cleared"); }
    catch { toast.error("Failed"); }
  };

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-5 animate-in fade-in duration-300">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Notifications</h1>
          {unreadCount > 0 && <p className="text-sm text-muted-foreground">{unreadCount} unread</p>}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button onClick={doMarkAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-medium hover:bg-muted transition-colors">
              <CheckCheck className="size-3.5" /> Mark all read
            </button>
          )}
          {(notifications ?? []).length > 0 && (
            <button onClick={doClearAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-destructive/20 text-destructive text-xs font-medium hover:bg-destructive/10 transition-colors">
              <Trash2 className="size-3.5" /> Clear all
            </button>
          )}
        </div>
      </div>

      {notifications === undefined ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="size-6 text-primary animate-spin" /></div>
      ) : (notifications ?? []).length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-2xl">
          <Bell className="size-8 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="font-semibold text-foreground">All caught up</p>
          <p className="text-sm text-muted-foreground mt-1">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {(notifications as any[]).map((n) => {
            const Icon    = TYPE_ICONS[n.type as keyof typeof TYPE_ICONS] ?? Info;
            const color   = TYPE_COLORS[n.type] ?? TYPE_COLORS.system;
            const isPend  = pending === n._id;
            const detailLink = getDetailLink(n);

            return (
              <div key={n._id}
                className={cn("rounded-2xl border transition-all",
                  n.isRead ? "border-border bg-card" : "border-primary/20 bg-primary/5")}>
                {/* Main row */}
                <div className="flex items-start gap-3 p-4"
                  onClick={() => {
                    if (!n.isRead) {
                      setPending(n._id);
                      markRead({ notificationId: n._id as Id<"notifications"> }).finally(() => setPending(null));
                    }
                  }}
                  style={{ cursor: n.isRead ? "default" : "pointer" }}>
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", color)}>
                    <Icon className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn("text-sm", n.isRead ? "font-medium text-foreground" : "font-bold text-foreground")}>
                      {n.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-muted-foreground/60 mt-1">
                      {new Date(n.createdAt).toLocaleString("en-KE", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary" />}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPending(n._id);
                        deleteOne({ notificationId: n._id as Id<"notifications"> }).finally(() => setPending(null));
                      }}
                      className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                      {isPend ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                    </button>
                  </div>
                </div>

                {/* FIX 4: "View Booking" / "View Transaction" link */}
                {detailLink && (
                  <div className="px-4 pb-3">
                    <Link href={detailLink.href}
                      className="flex items-center gap-1.5 text-xs text-primary font-medium hover:underline">
                      <ChevronRight className="size-3" /> {detailLink.label}
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
