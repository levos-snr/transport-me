"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import type { Id } from "@/convex/_generated/dataModel";

interface Notification {
  _id: Id<"notifications">;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: number;
}

interface NotificationListProps {
  notifications: Notification[];
  onClose: () => void;
}

export function NotificationList({ notifications, onClose }: NotificationListProps) {
  const markAsRead = useMutation(api.notifications.markAsRead);

  const handleMarkRead = async (id: Id<"notifications">) => {
    await markAsRead({ notificationId: id });
  };

  if (notifications.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <p>No notifications</p>
      </div>
    );
  }

  return (
    <div className="max-h-96 overflow-y-auto">
      {notifications.map((notification) => (
        <Card
          key={notification._id}
          className={`m-2 cursor-pointer hover:bg-gray-50 ${
            !notification.isRead ? "bg-blue-50" : ""
          }`}
          onClick={() => {
            if (!notification.isRead) {
              handleMarkRead(notification._id);
            }
          }}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-sm">{notification.title}</h4>
                  {!notification.isRead && (
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                <p className="text-xs text-gray-400">
                  {format(new Date(notification.createdAt), "MMM dd, yyyy HH:mm")}
                </p>
              </div>
              {!notification.isRead && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleMarkRead(notification._id);
                  }}
                >
                  <CheckCircle className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

