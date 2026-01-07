import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { verifyPayment } from "@/lib/payments/mpesa";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

/**
 * GET /api/payments/verify - Verify M-Pesa payment status
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const checkoutRequestID = searchParams.get("checkoutRequestID");

    if (!checkoutRequestID) {
      return NextResponse.json(
        { error: "checkoutRequestID is required" },
        { status: 400 }
      );
    }

    // Find payment by checkout request ID
    const payment = await convexClient.query(api.payments.getByCheckoutRequestID, {
      checkoutRequestID,
    });

    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    // If already completed or failed, return current status
    if (payment.status === "completed" || payment.status === "failed") {
      return NextResponse.json({
        success: payment.status === "completed",
        status: payment.status,
        mpesaReceiptNumber: payment.mpesaReceiptNumber,
      });
    }

    // Verify payment with M-Pesa API
    const verification = await verifyPayment(checkoutRequestID);

    if (verification.success && verification.mpesaReceiptNumber) {
      // Update payment status
      await convexClient.mutation(api.payments.updateStatus, {
        paymentId: payment._id,
        status: "completed",
        mpesaReceiptNumber: verification.mpesaReceiptNumber,
      });

      // Update booking
      await convexClient.mutation(api.payments.verifyPayment, {
        paymentId: payment._id,
        bookingId: payment.bookingId,
        transactionId: checkoutRequestID,
        success: true,
        mpesaReceiptNumber: verification.mpesaReceiptNumber,
      });

      return NextResponse.json({
        success: true,
        status: "completed",
        mpesaReceiptNumber: verification.mpesaReceiptNumber,
      });
    } else if (verification.resultCode && verification.resultCode !== "0") {
      // Payment failed or cancelled
      await convexClient.mutation(api.payments.updateStatus, {
        paymentId: payment._id,
        status: "failed",
        failureReason: verification.resultDesc || "Payment cancelled or failed",
      });

      await convexClient.mutation(api.payments.verifyPayment, {
        paymentId: payment._id,
        bookingId: payment.bookingId,
        transactionId: checkoutRequestID,
        success: false,
        failureReason: verification.resultDesc || "Payment cancelled or failed",
      });

      return NextResponse.json({
        success: false,
        status: "failed",
        error: verification.resultDesc,
      });
    }

    // Still pending
    return NextResponse.json({
      success: false,
      status: "pending",
      message: "Payment is still pending",
    });
  } catch (error: any) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: error.message || "Payment verification failed" },
      { status: 500 }
    );
  }
}

