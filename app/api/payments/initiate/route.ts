// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: app/api/payments/initiate/route.ts
// REPLACES:  existing app/api/payments/initiate/route.ts
// RUNTIME:   Node.js — pesafy uses node:crypto for password encryption
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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
  // ── Parse ─────────────────────────────────────────────────────────────────
  let body: InitiateBody;
  try {
    body = (await request.json()) as InitiateBody;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const { paymentId, phoneNumber, amount, bookingCode } = body;

  // ── Validate inputs (saves Daraja API quota on bad requests) ──────────────
  if (!paymentId || !phoneNumber || !amount || !bookingCode) {
    return NextResponse.json(
      { success: false, error: "Missing required fields: paymentId, phoneNumber, amount, bookingCode" },
      { status: 400 },
    );
  }
  if (typeof amount !== "number" || amount <= 0 || !isFinite(amount)) {
    return NextResponse.json({ success: false, error: "Invalid amount" }, { status: 400 });
  }
  // Enforce Safaricom 2547XXXXXXXX format
  if (!/^2547\d{8}$/.test(phoneNumber)) {
    return NextResponse.json(
      { success: false, error: "Invalid phone number — expected format 2547XXXXXXXX" },
      { status: 400 },
    );
  }

  // ── Read env ──────────────────────────────────────────────────────────────
  const consumerKey    = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const shortCode      = process.env.MPESA_SHORTCODE    ?? "174379";
  const passKey        = process.env.MPESA_PASSKEY       ?? "";
  const environment    = (process.env.MPESA_ENVIRONMENT ?? "sandbox") as "sandbox" | "production";
  const callbackUrl    = process.env.MPESA_CALLBACK_URL;

  // Helper: mark payment failed in Convex + return error response
  const failAndMark = async (reason: string, httpStatus = 500) => {
    console.error("[payments/initiate] FAIL:", reason);
    try {
      await convex.mutation(api.payments.markStkFailed, {
        paymentId: paymentId as Id<"payments">,
        reason,
      });
    } catch (e) {
      console.error("[payments/initiate] Could not mark payment failed:", e);
    }
    return NextResponse.json({ success: false, error: reason }, { status: httpStatus });
  };

  if (!consumerKey || !consumerSecret) return failAndMark("MPESA_CONSUMER_KEY / MPESA_CONSUMER_SECRET not configured");
  if (!passKey)                        return failAndMark("MPESA_PASSKEY not configured");
  if (!callbackUrl)                    return failAndMark("MPESA_CALLBACK_URL not configured");

  // ── Fire STK Push ─────────────────────────────────────────────────────────
  try {
    const mpesa = new Mpesa({
      consumerKey,
      consumerSecret,
      environment,
      lipaNaMpesaShortCode: shortCode,
      lipaNaMpesaPassKey:   passKey,
    });

    // Daraja hard limits: accountReference ≤ 12 chars, transactionDesc ≤ 13 chars
    const accountReference = bookingCode.replace(/-/g, "").slice(0, 12);

    console.log("[payments/initiate] Firing STK Push:", { amount, phoneNumber, accountReference, environment });

    const response = await mpesa.stkPush({
      amount,
      phoneNumber,
      callbackUrl,
      accountReference,
      transactionDesc: "KituiTravellers",
      transactionType: "CustomerPayBillOnline",
    });

    console.log("[payments/initiate] STK Push queued ✓", {
      merchantRequestId: response.MerchantRequestID,
      checkoutRequestId: response.CheckoutRequestID,
    });

    // Persist Daraja IDs so the callback/query can reconcile later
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
  return NextResponse.json({ error: "Method Not Allowed" }, { status: 405 });
}
