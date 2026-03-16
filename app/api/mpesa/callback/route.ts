/**
 * app/api/mpesa/callback/route.ts
 *
 * Receives Daraja M-Pesa STK Push callback POSTs.
 * Calls the Convex handleMpesaCallback mutation to update payment + booking.
 *
 * Daraja sends this to MPESA_CALLBACK_URL when the user completes/cancels
 * the STK Push on their phone.
 */

import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

interface DarajaCallback {
  Body: {
    stkCallback: {
      MerchantRequestID:  string;
      CheckoutRequestID:  string;
      ResultCode:         number;
      ResultDesc:         string;
      CallbackMetadata?: {
        Item: Array<{ Name: string; Value?: string | number }>;
      };
    };
  };
}

export async function POST(request: NextRequest) {
  let body: DarajaCallback;

  try {
    body = (await request.json()) as DarajaCallback;
  } catch {
    console.error("[mpesa/callback] Invalid JSON body");
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const { stkCallback } = body.Body ?? {};

  if (!stkCallback) {
    console.error("[mpesa/callback] Missing stkCallback in body");
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }

  const {
    MerchantRequestID,
    CheckoutRequestID,
    ResultCode,
    ResultDesc,
    CallbackMetadata,
  } = stkCallback;

  console.log("[mpesa/callback] Received:", { CheckoutRequestID, ResultCode, ResultDesc });

  // Extract metadata items (only present on success, ResultCode === 0)
  let mpesaReceiptNumber: string | undefined;
  let amount: number | undefined;
  let phoneNumber: string | undefined;
  let transactionDate: number | undefined;

  if (CallbackMetadata?.Item) {
    for (const item of CallbackMetadata.Item) {
      if (item.Name === "MpesaReceiptNumber" && item.Value) {
        mpesaReceiptNumber = String(item.Value);
      }
      if (item.Name === "Amount" && item.Value) {
        amount = Number(item.Value);
      }
      if (item.Name === "PhoneNumber" && item.Value) {
        phoneNumber = String(item.Value);
      }
      if (item.Name === "TransactionDate" && item.Value) {
        // Daraja sends date as YYYYMMDDHHmmss — convert to ms timestamp
        const raw = String(item.Value);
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
  }

  try {
    await convex.mutation(api.payments.handleMpesaCallback, {
      checkoutRequestId:  CheckoutRequestID,
      merchantRequestId:  MerchantRequestID,
      resultCode:         ResultCode,
      resultDesc:         ResultDesc,
      mpesaReceiptNumber,
      amount,
      phoneNumber,
      transactionDate,
    });

    console.log("[mpesa/callback] Convex updated successfully ✓", {
      CheckoutRequestID,
      ResultCode,
      mpesaReceiptNumber,
    });
  } catch (err) {
    // Log but still return 200 to Daraja — we don't want retries
    console.error("[mpesa/callback] Convex mutation failed:", err);
  }

  // Daraja expects a 200 with this exact body shape
  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
