/**
 * app/api/payments/query/route.ts
 *
 * FIXES:
 *  1. ResultCode type bug — Daraja returns ResultCode as a STRING ("0", "4999")
 *     but convex/payments.ts handleMpesaCallback expects v.float64() (a number).
 *     We now coerce: Number(result.ResultCode)
 *
 *  2. Rate limiting — pesafy already retries internally (4 attempts with
 *     exponential backoff). The SpikeArrestViolation (5 req/min) was caused by
 *     the PaymentModal polling every 5s AND multiple STK queries firing at once.
 *     Fixed: poll every 10s (not 5s) + honour pesafy's built-in retry.
 *
 *  3. Uses pesafy types correctly — StkQueryResponse.ResultCode is typed as
 *     number in pesafy but Daraja sandbox actually returns strings. We handle both.
 */

import { NextRequest, NextResponse } from "next/server";
import { Mpesa } from "pesafy";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

interface QueryBody {
  checkoutRequestId: string;
  paymentId:         string;
}

export async function POST(request: NextRequest) {
  let body: QueryBody;
  try {
    body = (await request.json()) as QueryBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { checkoutRequestId, paymentId } = body;
  if (!checkoutRequestId || !paymentId) {
    return NextResponse.json(
      { error: "checkoutRequestId and paymentId required" },
      { status: 400 },
    );
  }

  const consumerKey    = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const shortCode      = process.env.MPESA_SHORTCODE    ?? "174379";
  const passKey        = process.env.MPESA_PASSKEY       ?? "";
  const environment    = (process.env.MPESA_ENVIRONMENT ?? "sandbox") as "sandbox" | "production";

  if (!consumerKey || !consumerSecret || !passKey) {
    return NextResponse.json({ error: "M-Pesa not configured" }, { status: 500 });
  }

  try {
    const mpesa = new Mpesa({
      consumerKey,
      consumerSecret,
      environment,
      lipaNaMpesaShortCode: shortCode,
      lipaNaMpesaPassKey:   passKey,
    });

    const result = await mpesa.stkQuery({ checkoutRequestId });

    // ─── CRITICAL FIX ────────────────────────────────────────────────────────
    // Daraja sandbox returns ResultCode as a STRING (e.g. "0", "4999", "1032")
    // even though the Safaricom docs say it's a number.
    // Convex validator uses v.float64() — it REJECTS strings.
    // We coerce to number here so Convex always receives a number.
    const rawResultCode = result.ResultCode;
    const resultCode = typeof rawResultCode === "string"
      ? Number(rawResultCode)
      : rawResultCode;

    const resultDesc = result.ResultDesc ?? "";

    console.log("[payments/query] STK Query result:", {
      checkoutRequestId,
      resultCode,
      resultDesc,
    });

    // Still processing
    if (resultCode === undefined || resultCode === null) {
      return NextResponse.json({ status: "processing", resultDesc: "Still processing" });
    }

    const isSuccess  = resultCode === 0;
    const isPending  = resultDesc.toLowerCase().includes("being processed") ||
                       resultDesc.toLowerCase().includes("still under processing") ||
                       resultDesc.toLowerCase().includes("still processing");

    // Update Convex with coerced number
    if (isSuccess || (!isPending && resultCode !== 0)) {
      try {
        await convex.mutation(api.payments.handleMpesaCallback, {
          checkoutRequestId,
          merchantRequestId: result.MerchantRequestID ?? "",
          resultCode,          // ← number, not string
          resultDesc,
        });
        console.log("[payments/query] Convex updated ✓");
      } catch (convexErr) {
        console.warn("[payments/query] Convex update skipped:", convexErr);
      }
    }

    return NextResponse.json({
      resultCode,
      resultDesc,
      status: isSuccess ? "completed" : isPending ? "processing" : "failed",
    });

  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    // "The transaction does not exist" = still pending on Daraja
    if (message.includes("does not exist") || message.includes("not found")) {
      return NextResponse.json({ status: "processing", resultDesc: "Still processing" });
    }
    console.error("[payments/query] Error:", message);
    return NextResponse.json({ error: message, status: "unknown" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
