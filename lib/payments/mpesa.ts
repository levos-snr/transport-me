// M-Pesa Daraja API integration
// This is a placeholder implementation - integrate with actual Safaricom Daraja API

export interface MPesaPaymentRequest {
  phoneNumber: string;
  amount: number;
  accountReference: string;
  transactionDesc: string;
}

export interface MPesaPaymentResponse {
  success: boolean;
  checkoutRequestID?: string;
  customerMessage?: string;
  merchantRequestID?: string;
  responseCode?: string;
  responseDescription?: string;
  errorMessage?: string;
}

export async function initiateSTKPush(
  request: MPesaPaymentRequest
): Promise<MPesaPaymentResponse> {
  // In production, this would call Safaricom Daraja API
  // For now, return a simulated response
  
  if (!process.env.MPESA_CONSUMER_KEY || !process.env.MPESA_CONSUMER_SECRET) {
    console.log("M-Pesa (not configured):", request);
    return {
      success: false,
      errorMessage: "M-Pesa API credentials not configured",
    };
  }

  try {
    // Step 1: Get access token
    const auth = Buffer.from(
      `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString("base64");

    const tokenResponse = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );

    const { access_token } = await tokenResponse.json();

    // Step 2: Initiate STK Push
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3);
    const password = Buffer.from(
      `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
    ).toString("base64");

    const baseUrl = process.env.MPESA_ENVIRONMENT === "production"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";

    const phoneNumber = request.phoneNumber.replace(/\D/g, "");
    const formattedPhone = phoneNumber.startsWith("254") 
      ? phoneNumber.slice(3) 
      : phoneNumber.slice(-9);

    const stkResponse = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: process.env.MPESA_SHORTCODE,
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: Math.floor(request.amount), // M-Pesa requires integer
          PartyA: `254${formattedPhone}`,
          PartyB: process.env.MPESA_SHORTCODE,
          PhoneNumber: `254${formattedPhone}`,
          CallBackURL: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/webhooks/payments/mpesa`,
          AccountReference: request.accountReference,
          TransactionDesc: request.transactionDesc,
        }),
      }
    );

    const result = await stkResponse.json();

    if (result.ResponseCode === "0") {
      return {
        success: true,
        checkoutRequestID: result.CheckoutRequestID,
        customerMessage: result.CustomerMessage,
        merchantRequestID: result.MerchantRequestID,
        responseCode: result.ResponseCode,
        responseDescription: result.ResponseDescription,
      };
    }

    return {
      success: false,
      responseCode: result.ResponseCode,
      responseDescription: result.ResponseDescription,
      errorMessage: result.errorMessage,
    };
  } catch (error) {
    console.error("M-Pesa STK Push error:", error);
    return {
      success: false,
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function verifyPayment(checkoutRequestID: string): Promise<{
  success: boolean;
  resultCode?: string;
  resultDesc?: string;
  mpesaReceiptNumber?: string;
}> {
  if (!process.env.MPESA_CONSUMER_KEY || !process.env.MPESA_CONSUMER_SECRET) {
    return {
      success: false,
      resultDesc: "M-Pesa API credentials not configured",
    };
  }

  try {
    // Step 1: Get access token
    const auth = Buffer.from(
      `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString("base64");

    const tokenResponse = await fetch(
      `${process.env.MPESA_ENVIRONMENT === "production" 
        ? "https://api.safaricom.co.ke" 
        : "https://sandbox.safaricom.co.ke"}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );

    if (!tokenResponse.ok) {
      return {
        success: false,
        resultDesc: "Failed to get access token",
      };
    }

    const { access_token } = await tokenResponse.json();

    // Step 2: Query STK Push status
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, "").slice(0, -3);
    const password = Buffer.from(
      `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
    ).toString("base64");

    const queryResponse = await fetch(
      `${process.env.MPESA_ENVIRONMENT === "production"
        ? "https://api.safaricom.co.ke"
        : "https://sandbox.safaricom.co.ke"}/mpesa/stkpushquery/v1/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: process.env.MPESA_SHORTCODE,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutRequestID,
        }),
      }
    );

    const result = await queryResponse.json();

    if (result.ResultCode === "0") {
      // Payment successful
      const metadata = result.CallbackMetadata?.Item || [];
      const mpesaReceiptNumber = metadata.find(
        (item: any) => item.Name === "MpesaReceiptNumber"
      )?.Value;

      return {
        success: true,
        resultCode: result.ResultCode,
        resultDesc: result.ResultDesc,
        mpesaReceiptNumber,
      };
    }

    return {
      success: false,
      resultCode: result.ResultCode,
      resultDesc: result.ResultDesc,
    };
  } catch (error) {
    console.error("M-Pesa verification error:", error);
    return {
      success: false,
      resultDesc: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

