import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { sendTripReminder } from "@/lib/notifications";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

/**
 * POST /api/cron/send-reminders - Cron job to send trip reminders
 * This should be called by Vercel Cron or similar service
 */
export async function POST(req: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const remindersSent = [];

    // Check for 24-hour reminders
    const bookings24hr = await convexClient.query(api.reminders.getBookingsForReminder, {
      hoursBefore: 24,
    });

    for (const { booking, schedule } of bookings24hr) {
      const route = await convexClient.query(api.routes.getById, {
        routeId: booking.routeId,
      });

      if (route) {
        // Send reminder via notification system
        await sendTripReminder(
          convexClient as any,
          booking.userId,
          booking,
          route,
          schedule,
          24
        );
        remindersSent.push({ bookingId: booking._id, type: "24hr" });
      }
    }

    // Check for 3-hour reminders
    const bookings3hr = await convexClient.query(api.reminders.getBookingsForReminder, {
      hoursBefore: 3,
    });

    for (const { booking, schedule } of bookings3hr) {
      const route = await convexClient.query(api.routes.getById, {
        routeId: booking.routeId,
      });

      if (route) {
        await sendTripReminder(
          convexClient as any,
          booking.userId,
          booking,
          route,
          schedule,
          3
        );
        remindersSent.push({ bookingId: booking._id, type: "3hr" });
      }
    }

    // Check for 30-minute reminders
    const bookings30min = await convexClient.query(api.reminders.getBookingsForReminder, {
      hoursBefore: 0.5,
    });

    for (const { booking, schedule } of bookings30min) {
      const route = await convexClient.query(api.routes.getById, {
        routeId: booking.routeId,
      });

      if (route) {
        await sendTripReminder(
          convexClient as any,
          booking.userId,
          booking,
          route,
          schedule,
          0.5
        );
        remindersSent.push({ bookingId: booking._id, type: "30min" });
      }
    }

    return NextResponse.json({
      success: true,
      remindersSent: remindersSent.length,
      details: remindersSent,
    });
  } catch (error: any) {
    console.error("Reminder cron error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send reminders" },
      { status: 500 }
    );
  }
}

// Allow GET for testing
export async function GET(req: NextRequest) {
  return POST(req);
}

