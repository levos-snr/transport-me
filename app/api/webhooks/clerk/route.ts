import { NextRequest, NextResponse } from "next/server";

/**
 * Clerk webhook endpoint - forwards to Convex HTTP action
 * This endpoint receives Clerk webhooks and forwards them to Convex
 * The actual processing happens in convex/http.ts
 */
export async function POST(req: NextRequest) {
  try {
    const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL;
    
    if (!CONVEX_URL) {
      return NextResponse.json(
        { error: "Convex URL not configured" },
        { status: 500 }
      );
    }

    // Forward the webhook to Convex HTTP action
    const body = await req.text();
    const headers = Object.fromEntries(req.headers.entries());

    const response = await fetch(`${CONVEX_URL}/clerk-webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body,
    });

    if (!response.ok) {
      console.error("Convex webhook error:", await response.text());
      return NextResponse.json(
        { error: "Webhook processing failed" },
        { status: response.status }
      );
    }

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error("Webhook forwarding error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

