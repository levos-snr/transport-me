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

    let paymentStatus = "pending";
    let paymentTransactionId = `TXN-${Date.now()}`;
    let checkoutRequestID: string | null = null;

    // Process payment based on method
    if (paymentMethod === "mpesa") {
      const { initiateSTKPush } = await import("@/lib/payments/mpesa");
      
      const phoneNumber = paymentDetails?.phone || booking.passengerPhone;
      if (!phoneNumber) {
        return NextResponse.json(
          { error: "Phone number is required for M-Pesa payment" },
          { status: 400 }
        );
      }

      const mpesaResponse = await initiateSTKPush({
        phoneNumber,
        amount: booking.amount,
        accountReference: booking.bookingCode,
        transactionDesc: `Payment for booking ${booking.bookingCode}`,
      });

      if (!mpesaResponse.success) {
        return NextResponse.json(
          { 
            error: mpesaResponse.errorMessage || mpesaResponse.responseDescription || "M-Pesa payment initiation failed",
            details: mpesaResponse
          },
          { status: 400 }
        );
      }

      checkoutRequestID = mpesaResponse.checkoutRequestID || null;
      paymentTransactionId = mpesaResponse.merchantRequestID || paymentTransactionId;
      paymentStatus = "pending"; // M-Pesa payments are pending until webhook confirms
    } else if (paymentMethod === "card") {
      // For card payments, integrate with Stripe
      const { createPaymentIntent } = await import("@/lib/payments/stripe");
      
      const stripeResponse = await createPaymentIntent({
        amount: booking.amount,
        currency: "kes",
        bookingId: bookingId,
        paymentMethod: paymentDetails,
      });

      if (!stripeResponse.success) {
        return NextResponse.json(
          { error: stripeResponse.error || "Card payment initiation failed" },
          { status: 400 }
        );
      }

      paymentTransactionId = stripeResponse.paymentIntentId || paymentTransactionId;
      paymentStatus = "pending";
    } else {
      return NextResponse.json(
        { error: "Unsupported payment method" },
        { status: 400 }
      );
    }

    // Create payment record
    const paymentId = await convexClient.mutation(api.payments.create, {
      bookingId,
      userId,
      amount: booking.amount,
      currency: "KES",
      method: paymentMethod as "mpesa" | "card" | "cash",
      transactionId: paymentTransactionId,
      phoneNumber: paymentDetails?.phone || booking.passengerPhone || null,
      metadata: {
        ...paymentDetails,
        checkoutRequestID,
      },
    });

    // Update booking payment status to pending (will be updated by webhook)
    await convexClient.mutation(api.bookings.updatePaymentStatus, {
      bookingId,
      paymentStatus: paymentStatus as "paid" | "pending" | "failed",
      paymentMethod,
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
      paymentId,
      checkoutRequestID,
      message: paymentMethod === "mpesa" 
        ? "M-Pesa STK Push sent to your phone. Please complete the payment."
        : "Payment initiated successfully. Please complete the payment.",
    });
  } catch (error: any) {
    console.error("Payment processing error:", error);
    return NextResponse.json(
      { error: error.message || "Payment processing failed" },
      { status: 500 }
    );
  }
}

