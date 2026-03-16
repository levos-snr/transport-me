/**
 * app/api/payments/initiate/route.ts
 *
 * Fires the M-Pesa STK Push via pesafy.
 * Runs in Next.js Node.js runtime (pesafy uses node:crypto for encryption).
 *
 * FIXES:
 *  - Uses pesafy's Mpesa class correctly (stkPush method signature)
 *  - Proper error handling with PesafyError
 *  - accountReference trimmed to 12 chars (Daraja limit)
 */

import { NextRequest, NextResponse } from "next/server";
import { Mpesa } from "pesafy";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

interface InitiateBody {
  paymentId:   string;
  phoneNumber: string;
  amount:      number;
  bookingCode: string;
}

export async function POST(request: NextRequest) {
  let body: InitiateBody;
  try {
    body = (await request.json()) as InitiateBody;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const { paymentId, phoneNumber, amount, bookingCode } = body;
  if (!paymentId || !phoneNumber || !amount || !bookingCode) {
    return NextResponse.json(
      { success: false, error: "Missing required fields" },
      { status: 400 },
    );
  }

  const consumerKey    = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const shortCode      = process.env.MPESA_SHORTCODE    ?? "174379";
  const passKey        = process.env.MPESA_PASSKEY       ?? "";
  const environment    = (process.env.MPESA_ENVIRONMENT ?? "sandbox") as "sandbox" | "production";
  const callbackUrl    = process.env.MPESA_CALLBACK_URL;

  const failAndMark = async (reason: string, status = 500) => {
    console.error("[/api/payments/initiate] FAIL:", reason);
    try {
      await convex.mutation(api.payments.markStkFailed, {
        paymentId: paymentId as Id<"payments">,
        reason,
      });
    } catch (e) {
      console.error("[/api/payments/initiate] Could not mark failed:", e);
    }
    return NextResponse.json({ success: false, error: reason }, { status });
  };

  if (!consumerKey || !consumerSecret) return failAndMark("MPESA_CONSUMER_KEY / MPESA_CONSUMER_SECRET missing");
  if (!passKey)     return failAndMark("MPESA_PASSKEY missing");
  if (!callbackUrl) return failAndMark("MPESA_CALLBACK_URL missing");

  try {
    const mpesa = new Mpesa({
      consumerKey,
      consumerSecret,
      environment,
      lipaNaMpesaShortCode: shortCode,
      lipaNaMpesaPassKey:   passKey,
    });

    // accountReference max 12 chars (Daraja limit)
    const accountReference = bookingCode.replace(/-/g, "").slice(0, 12);

    console.log("[/api/payments/initiate] Firing STK Push", {
      amount,
      phoneNumber,
      accountReference,
      environment,
      callbackUrl,
    });

    const response = await mpesa.stkPush({
      amount,
      phoneNumber,
      callbackUrl,
      accountReference,
      transactionDesc:  "TransportMe",
      transactionType:  "CustomerPayBillOnline",
    });

    console.log("[/api/payments/initiate] STK Push queued ✓", {
      merchantRequestId: response.MerchantRequestID,
      checkoutRequestId: response.CheckoutRequestID,
    });

    await convex.mutation(api.payments.attachStkResponse, {
      paymentId:         paymentId as Id<"payments">,
      merchantRequestId: response.MerchantRequestID,
      checkoutRequestId: response.CheckoutRequestID,
    });

    return NextResponse.json({
      success:           true,
      checkoutRequestId: response.CheckoutRequestID,
      customerMessage:   response.CustomerMessage,
    });

  } catch (err) {
    const message = err instanceof Error ? err.message : "STK Push failed";
    return failAndMark(message);
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
