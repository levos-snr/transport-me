"use client";

/**
 * app/(dashboard)/user/notifications/page.tsx
 * → URL: /user/notifications
 *
 * Features:
 *  - Real-time list via useQuery (Convex pushes updates)
 *  - Filter tabs: All / Unread
 *  - Mark single or all as read
 *  - Delete single or clear all
 *  - Tapping a notification marks it read + links to the booking
 */

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import {
  Bell, CheckCircle2, XCircle, CreditCard, Bus,
  Info, Trash2, CheckCheck, Loader2, BellOff, Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";

// ── Type → icon/colour config ─────────────────────────────────

type NotifType =
  | "booking_confirmed" | "booking_cancelled"
  | "payment_received"  | "payment_failed"
  | "trip_reminder"     | "trip_started"
  | "trip_completed"    | "system";

const TYPE_CFG: Record<NotifType, {
  icon: React.ElementType;
  iconCls: string;
  bgCls: string;
}> = {
  booking_confirmed: { icon: CheckCircle2, iconCls: "text-emerald-400", bgCls: "bg-emerald-400/10" },
  booking_cancelled: { icon: XCircle,      iconCls: "text-destructive",  bgCls: "bg-destructive/10" },
  payment_received:  { icon: CreditCard,   iconCls: "text-emerald-400", bgCls: "bg-emerald-400/10" },
  payment_failed:    { icon: CreditCard,   iconCls: "text-destructive",  bgCls: "bg-destructive/10" },
  trip_reminder:     { icon: Clock,        iconCls: "text-amber-400",    bgCls: "bg-amber-400/10"   },
  trip_started:      { icon: Bus,          iconCls: "text-blue-400",     bgCls: "bg-blue-400/10"    },
  trip_completed:    { icon: CheckCircle2, iconCls: "text-blue-400",     bgCls: "bg-blue-400/10"    },
  system:            { icon: Info,         iconCls: "text-primary",      bgCls: "bg-primary/10"     },
};

function timeAgo(ts: number): string {
  const s     = Math.floor((Date.now() - ts) / 1000);
  const mins  = Math.floor(s  / 60);
  const hours = Math.floor(s  / 3600);
  const days  = Math.floor(s  / 86400);
  if (s    <  60) return "Just now";
  if (mins <  60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  <  7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString("en-KE", { month: "short", day: "numeric" });
}

// ── Page ──────────────────────────────────────────────────────

export default function NotificationsPage() {
  const { data: session, isPending } = useSession();
  const [filter, setFilter] = React.useState<"all" | "unread">("all");

  const notifications = useQuery(
    api.notifications.getMyNotifications,
    isPending || !session?.user ? "skip" : { unreadOnly: filter === "unread" },
  );

  const markOne   = useMutation(api.notifications.markAsRead);
  const markAll   = useMutation(api.notifications.markAllAsRead);
  const deleteOne = useMutation(api.notifications.deleteNotification);
  const clearAll  = useMutation(api.notifications.clearAllNotifications);

  // Count unread from the full (unfiltered) list when showing "Unread" tab label
  const allNotifs   = useQuery(
    api.notifications.getMyNotifications,
    isPending || !session?.user ? "skip" : {},
  );
  const unreadCount = (allNotifs ?? []).filter((n) => !n.isRead).length;

  const handleMarkAll = async () => {
    const res = await markAll({});
    if (res.count > 0) toast.success(`Marked ${res.count} as read`);
  };

  const handleClearAll = async () => {
    if (!confirm("Delete all notifications? This cannot be undone.")) return;
    const res = await clearAll({});
    toast.success(`Cleared ${res.count} notification${res.count !== 1 ? "s" : ""}`);
  };

  const handleClickNotif = async (
    id: Id<"notifications">,
    isRead: boolean,
  ) => {
    if (!isRead) await markOne({ notificationId: id });
  };

  const isLoading = isPending || (!!session?.user && notifications === undefined);
  const list      = notifications ?? [];

  return (
    <div className="p-5 lg:p-8 max-w-3xl mx-auto space-y-5 animate-in fade-in duration-400">

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1
            className="text-2xl font-black text-foreground"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0
              ? `${unreadCount} unread`
              : "You're all caught up"}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border border-border hover:bg-muted transition-colors font-medium"
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </button>
          )}
          {list.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors font-medium"
            >
              <Trash2 className="size-3.5" />
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* ── Filter tabs ── */}
      <div className="flex rounded-xl border border-input overflow-hidden w-fit">
        {(["all", "unread"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={cn(
              "px-4 h-9 text-xs font-medium capitalize transition-colors",
              filter === tab
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {tab === "unread"
              ? `Unread${unreadCount > 0 ? ` (${unreadCount})` : ""}`
              : "All"}
          </button>
        ))}
      </div>

      {/* ── Loading ── */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      )}

      {/* ── Empty state ── */}
      {!isLoading && list.length === 0 && (
        <div className="text-center py-16 border border-dashed border-border rounded-2xl">
          <BellOff className="size-8 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="font-semibold text-foreground mb-1">
            {filter === "unread" ? "No unread notifications" : "No notifications yet"}
          </p>
          <p className="text-sm text-muted-foreground">
            {filter === "unread"
              ? "Switch to 'All' to see your history."
              : "Updates about your bookings and payments will appear here."}
          </p>
          {filter === "unread" && (
            <button
              onClick={() => setFilter("all")}
              className="mt-3 text-xs text-primary hover:underline"
            >
              View all notifications
            </button>
          )}
        </div>
      )}

      {/* ── Notification list ── */}
      {!isLoading && list.length > 0 && (
        <div className="space-y-2">
          {list.map((notif) => {
            const cfg  = TYPE_CFG[notif.type as NotifType] ?? TYPE_CFG.system;
            const Icon = cfg.icon;

            return (
              <div
                key={notif._id}
                onClick={() => handleClickNotif(notif._id, notif.isRead)}
                className={cn(
                  "group relative flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all",
                  notif.isRead
                    ? "border-border bg-card hover:border-primary/20"
                    : "border-primary/25 bg-primary/5 hover:border-primary/40",
                )}
              >
                {/* Unread indicator */}
                {!notif.isRead && (
                  <div className="absolute top-4 right-10 w-2 h-2 rounded-full bg-primary" />
                )}

                {/* Icon */}
                <div className={cn(
                  "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                  cfg.bgCls,
                )}>
                  <Icon className={cn("size-4", cfg.iconCls)} />
                </div>

                {/* Body */}
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn(
                      "text-sm leading-snug",
                      notif.isRead ? "font-medium text-foreground" : "font-bold text-foreground",
                    )}>
                      {notif.title}
                    </p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0 mt-0.5">
                      {timeAgo(notif.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {notif.message}
                  </p>
                  {notif.data?.bookingId && (
                    <Link
                      href={`/user/bookings/${notif.data.bookingId}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1.5 font-medium"
                    >
                      View booking →
                    </Link>
                  )}
                </div>

                {/* Delete button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteOne({ notificationId: notif._id });
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all shrink-0 self-start"
                  title="Delete notification"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
