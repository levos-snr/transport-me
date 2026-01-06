import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { trackServerEvent } from "@/lib/posthog-server";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

/**
 * POST /api/payments/process - Process payment for a booking
 */
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, paymentMethod, paymentDetails } = await req.json();

    if (!bookingId || !paymentMethod) {
      return NextResponse.json(
        { error: "Booking ID and payment method are required" },
        { status: 400 }
      );
    }

    // Get booking to verify ownership
    const booking = await convexClient.query(api.bookings.getById, {
      bookingId,
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Simulate payment processing
    // In production, this would integrate with payment gateway (M-Pesa, Stripe, etc.)
    let paymentStatus = "paid";
    let paymentTransactionId = `TXN-${Date.now()}`;

    // Simulate payment gateway response
    // For M-Pesa: Call M-Pesa STK Push API
    // For Stripe: Create payment intent
    // For now, we'll simulate success after a short delay
    
    if (paymentMethod === "mpesa") {
      // Simulate M-Pesa STK Push
      // In production: await mpesaSTKPush(booking.amount, booking.passengerPhone, paymentDetails);
      paymentTransactionId = `MPESA-${Date.now()}`;
    } else if (paymentMethod === "card") {
      // Simulate card payment
      // In production: await stripePaymentIntent(booking.amount, paymentDetails);
      paymentTransactionId = `CARD-${Date.now()}`;
    }

    // Update booking payment status
    await convexClient.mutation(api.bookings.updatePaymentStatus, {
      bookingId,
      paymentStatus: paymentStatus as "paid" | "pending" | "failed",
      paymentMethod,
    });

    // Create payment record
    await convexClient.mutation(api.payments.create, {
      bookingId,
      userId,
      amount: booking.amount,
      currency: "KES",
      method: paymentMethod as "mpesa" | "card" | "cash",
      transactionId: paymentTransactionId,
      phoneNumber: paymentDetails?.phone || booking.passengerPhone || null,
      metadata: paymentDetails || {},
    });

    // Track server-side payment event
    await trackServerEvent(userId, "payment_processed", {
      booking_id: bookingId,
      payment_method: paymentMethod,
      amount: booking.amount,
      transaction_id: paymentTransactionId,
      currency: "KES",
    });

    return NextResponse.json({
      success: true,
      paymentStatus,
      transactionId: paymentTransactionId,
      message: "Payment processed successfully",
    });
  } catch (error: any) {
    console.error("Payment processing error:", error);
    return NextResponse.json(
      { error: error.message || "Payment processing failed" },
      { status: 500 }
    );
  }
}

