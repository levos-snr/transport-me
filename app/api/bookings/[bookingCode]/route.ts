import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

/**
 * GET /api/bookings/[bookingCode] - Get booking by code
 * User-controlled endpoint - users can view their own bookings
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { bookingCode: string } }
) {
  try {
    const { userId } = await auth();
    const { bookingCode } = params;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all user bookings and find the one with matching code
    const bookings = await convexClient.query(api.bookings.getByUser, {
      userId,
    });

    const booking = bookings?.find((b) => b.bookingCode === bookingCode);

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify ownership
    if (booking.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

