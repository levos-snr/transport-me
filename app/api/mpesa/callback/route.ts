/**
 * app/api/mpesa/callback/route.ts
 *
 * Receives Daraja M-Pesa STK Push callback POSTs.
 *
 * CRITICAL FIX: Daraja sends ResultCode as a NUMBER in callbacks (unlike
 * STK Query which sends strings). We use pesafy's isStkCallbackSuccess()
 * type guard and getCallbackValue() helpers for safe extraction.
 */

import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import {
  isStkCallbackSuccess,
  getCallbackValue,
  type StkPushCallback,
} from "pesafy";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(request: NextRequest) {
  let body: StkPushCallback;

  try {
    body = (await request.json()) as StkPushCallback;
  } catch {
    console.error("[mpesa/callback] Invalid JSON body");
    // Always 200 Daraja — never retry
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const { stkCallback } = body?.Body ?? {};

  if (!stkCallback) {
    console.error("[mpesa/callback] Missing stkCallback in body");
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const {
    MerchantRequestID,
    CheckoutRequestID,
    ResultCode,
    ResultDesc,
  } = stkCallback;

  // Coerce to number — Daraja can return strings in some environments
  const resultCode = typeof ResultCode === "string" ? Number(ResultCode) : ResultCode;

  console.log("[mpesa/callback] Received:", { CheckoutRequestID, resultCode, ResultDesc });

  // Use pesafy type guard for safe metadata extraction
  let mpesaReceiptNumber: string | undefined;
  let amount: number | undefined;
  let phoneNumber: string | undefined;
  let transactionDate: number | undefined;

  if (isStkCallbackSuccess(stkCallback)) {
    mpesaReceiptNumber = getCallbackValue(body, "MpesaReceiptNumber") as string | undefined;
    amount             = getCallbackValue(body, "Amount")             as number | undefined;
    phoneNumber        = getCallbackValue(body, "PhoneNumber")        as string | undefined;

    // TransactionDate from pesafy: number in YYYYMMDDHHmmss format
    const rawDate = getCallbackValue(body, "TransactionDate");
    if (rawDate) {
      const raw = String(rawDate);
      if (raw.length === 14) {
        const year  = Number(raw.slice(0, 4));
        const month = Number(raw.slice(4, 6)) - 1;
        const day   = Number(raw.slice(6, 8));
        const hour  = Number(raw.slice(8, 10));
        const min   = Number(raw.slice(10, 12));
        const sec   = Number(raw.slice(12, 14));
        transactionDate = new Date(year, month, day, hour, min, sec).getTime();
      }
    }
  }

  try {
    await convex.mutation(api.payments.handleMpesaCallback, {
      checkoutRequestId:  CheckoutRequestID,
      merchantRequestId:  MerchantRequestID,
      resultCode,          // ← always a number
      resultDesc:          ResultDesc ?? "",
      mpesaReceiptNumber,
      amount,
      phoneNumber:         phoneNumber ? String(phoneNumber) : undefined,
      transactionDate,
    });

    console.log("[mpesa/callback] Convex updated ✓", {
      CheckoutRequestID,
      resultCode,
      mpesaReceiptNumber,
    });
  } catch (err) {
    console.error("[mpesa/callback] Convex mutation failed:", err);
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
