import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convexClient = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL || "");

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // M-Pesa callback structure
    const {
      Body: {
        stkCallback: {
          CheckoutRequestID,
          ResultCode,
          ResultDesc,
          CallbackMetadata,
        },
      },
    } = body;

    if (ResultCode === 0) {
      // Payment successful
      const metadata = CallbackMetadata?.Item || [];
      const mpesaReceiptNumber = metadata.find(
        (item: any) => item.Name === "MpesaReceiptNumber"
      )?.Value;
      const amount = metadata.find((item: any) => item.Name === "Amount")?.Value;
      const phoneNumber = metadata.find((item: any) => item.Name === "PhoneNumber")?.Value;

      // Find payment by checkout request ID
      // This would require storing the checkout request ID when initiating payment
      // For now, this is a placeholder

      // Update payment status in Convex
      // await convexClient.mutation(api.payments.verifyPayment, {
      //   paymentId: ...,
      //   bookingId: ...,
      //   transactionId: CheckoutRequestID,
      //   success: true,
      //   mpesaReceiptNumber,
      // });

      return NextResponse.json({ success: true });
    } else {
      // Payment failed
      // Handle failure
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

