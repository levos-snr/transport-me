/**
 * app/api/payments/query/route.ts
 *
 * Queries Daraja directly to check STK Push status.
 * This is the KEY fix — it lets the client confirm payment status
 * without relying on the Daraja callback arriving (which fails in local dev
 * because Safaricom can't reach localhost).
 *
 * Called by PaymentModal every 5 seconds while in "waiting" state.
 * When Daraja confirms success/failure, this route also calls
 * confirmPaymentInConvex mutation to update the DB.
 *
 * API: POST /mpesa/stkpushquery/v1/query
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

    console.log("[payments/query] Daraja STK Query result:", {
      checkoutRequestId,
      resultCode: result.ResultCode,
      resultDesc: result.ResultDesc,
    });

    // ResultCode 0 = success, 1032 = cancelled, others = pending/failed
    const isSuccess  = result.ResultCode === 0;
    const isFailed   = result.ResultCode !== 0 && result.ResultCode !== undefined;
    // Daraja returns "The transaction is being processed" for still-pending
    const isPending  = result.ResultDesc?.includes("being processed") ||
                       result.ResultDesc?.includes("pending");

    // If we have a definitive result, update Convex immediately
    // (don't wait for callback — this is the fallback)
    if (isSuccess || (isFailed && !isPending)) {
      try {
        await convex.mutation(api.payments.handleMpesaCallback, {
          checkoutRequestId,
          merchantRequestId: result.MerchantRequestID ?? "",
          resultCode:        result.ResultCode,
          resultDesc:        result.ResultDesc ?? "",
        });
        console.log("[payments/query] Convex updated via query result ✓");
      } catch (convexErr) {
        // Non-fatal — might already be updated by callback
        console.warn("[payments/query] Convex update skipped:", convexErr);
      }
    }

    return NextResponse.json({
      resultCode: result.ResultCode,
      resultDesc: result.ResultDesc,
      status:     isSuccess ? "completed" : isPending ? "processing" : "failed",
    });

  } catch (err) {
    const message = err instanceof Error ? err.message : "Query failed";
    // "The transaction does not exist" means still pending on Daraja side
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
