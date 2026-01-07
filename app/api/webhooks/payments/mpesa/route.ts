import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // M-Pesa callback structure
    const stkCallback = body.Body?.stkCallback || body;
    const {
      CheckoutRequestID,
      ResultCode,
      ResultDesc,
      CallbackMetadata,
    } = stkCallback;

    if (!CheckoutRequestID) {
      console.error("Missing CheckoutRequestID in webhook");
      return NextResponse.json(
        { error: "Missing CheckoutRequestID" },
        { status: 400 }
      );
    }

    // Find payment by checkout request ID
    const payment = await convexClient.query(api.payments.getByCheckoutRequestID, {
      checkoutRequestID: CheckoutRequestID,
    });

    if (!payment) {
      console.error(`Payment not found for CheckoutRequestID: ${CheckoutRequestID}`);
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    if (ResultCode === 0) {
      // Payment successful
      const metadata = CallbackMetadata?.Item || [];
      const mpesaReceiptNumber = metadata.find(
        (item: any) => item.Name === "MpesaReceiptNumber"
      )?.Value;
      const amount = metadata.find((item: any) => item.Name === "Amount")?.Value;
      const phoneNumber = metadata.find((item: any) => item.Name === "PhoneNumber")?.Value;

      // Update payment status
      await convexClient.mutation(api.payments.updateStatus, {
        paymentId: payment._id,
        status: "completed",
        mpesaReceiptNumber: mpesaReceiptNumber || null,
      });

      // Verify payment and update booking
      await convexClient.mutation(api.payments.verifyPayment, {
        paymentId: payment._id,
        bookingId: payment.bookingId,
        transactionId: CheckoutRequestID,
        success: true,
        mpesaReceiptNumber: mpesaReceiptNumber || null,
      });

      return NextResponse.json({ success: true });
    } else {
      // Payment failed
      await convexClient.mutation(api.payments.updateStatus, {
        paymentId: payment._id,
        status: "failed",
        failureReason: ResultDesc || "Payment cancelled or failed",
      });

      // Update booking payment status
      await convexClient.mutation(api.payments.verifyPayment, {
        paymentId: payment._id,
        bookingId: payment.bookingId,
        transactionId: CheckoutRequestID,
        success: false,
        failureReason: ResultDesc || "Payment cancelled or failed",
      });

      return NextResponse.json({ success: false, error: ResultDesc });
    }
  } catch (error) {
    console.error("M-Pesa webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

