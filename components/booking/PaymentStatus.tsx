"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Clock, AlertCircle, RefreshCw } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

interface PaymentStatusProps {
  paymentId: Id<"payments">;
  bookingId: Id<"bookings">;
  checkoutRequestID?: string | null;
  onPaymentComplete?: () => void;
  onPaymentFailed?: () => void;
}

export function PaymentStatus({
  paymentId,
  bookingId,
  checkoutRequestID,
  onPaymentComplete,
  onPaymentFailed,
}: PaymentStatusProps) {
  const payment = useQuery(api.payments.getById, { paymentId });
  const booking = useQuery(api.bookings.getById, { bookingId });
  const updatePaymentStatus = useMutation(api.payments.updateStatus);
  const [isPolling, setIsPolling] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const MAX_POLLS = 60; // 5 minutes max (60 * 5 seconds)

  // Poll payment status for M-Pesa payments
  useEffect(() => {
    if (!checkoutRequestID || !payment || payment.status !== "pending") {
      return;
    }

    if (pollCount >= MAX_POLLS) {
      setIsPolling(false);
      return;
    }

    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/payments/verify?checkoutRequestID=${checkoutRequestID}`);
        const data = await response.json();

        if (data.success && data.status === "completed") {
          setIsPolling(false);
          if (onPaymentComplete) {
            onPaymentComplete();
          }
        } else if (data.status === "failed") {
          setIsPolling(false);
          if (onPaymentFailed) {
            onPaymentFailed();
          }
        } else {
          setPollCount((prev) => prev + 1);
        }
      } catch (error) {
        console.error("Payment polling error:", error);
        setPollCount((prev) => prev + 1);
      }
    }, 5000); // Poll every 5 seconds

    setIsPolling(true);

    return () => {
      clearInterval(pollInterval);
      setIsPolling(false);
    };
  }, [checkoutRequestID, payment, pollCount, onPaymentComplete, onPaymentFailed]);

  // Check if payment completed
  useEffect(() => {
    if (payment?.status === "completed" && onPaymentComplete) {
      onPaymentComplete();
    } else if (payment?.status === "failed" && onPaymentFailed) {
      onPaymentFailed();
    }
  }, [payment?.status, onPaymentComplete, onPaymentFailed]);

  if (!payment) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <Clock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-muted-foreground">Loading payment status...</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusIcon = () => {
    switch (payment.status) {
      case "completed":
        return <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />;
      case "failed":
        return <XCircle className="h-8 w-8 text-red-600 dark:text-red-400" />;
      case "processing":
        return <RefreshCw className="h-8 w-8 text-blue-600 dark:text-blue-400 animate-spin" />;
      default:
        return <Clock className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />;
    }
  };

  const getStatusMessage = () => {
    switch (payment.status) {
      case "completed":
        return {
          title: "Payment Successful!",
          description: payment.mpesaReceiptNumber
            ? `M-Pesa Receipt: ${payment.mpesaReceiptNumber}`
            : "Your payment has been confirmed.",
        };
      case "failed":
        return {
          title: "Payment Failed",
          description: payment.failureReason || "Payment could not be processed. Please try again.",
        };
      case "processing":
        return {
          title: "Processing Payment",
          description: "Your payment is being processed. Please wait...",
        };
      default:
        return {
          title: "Awaiting Payment",
          description: payment.method === "mpesa"
            ? "Please complete the M-Pesa payment on your phone. We'll update this automatically."
            : "Please complete your payment.",
        };
    }
  };

  const status = getStatusMessage();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          {getStatusIcon()}
          <div className="flex-1">
            <CardTitle>{status.title}</CardTitle>
            <CardDescription>{status.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {payment.status === "pending" && payment.method === "mpesa" && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  Check your phone
                </p>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                  An M-Pesa STK Push has been sent to {payment.phoneNumber || "your phone"}. 
                  Please enter your M-Pesa PIN to complete the payment.
                </p>
                {isPolling && (
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-2">
                    Checking payment status... ({pollCount * 5}s)
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {payment.status === "failed" && (
          <div className="space-y-2">
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="w-full"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </div>
        )}

        <div className="border-t pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Amount:</span>
            <span className="font-medium">KES {payment.amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Method:</span>
            <span className="font-medium capitalize">{payment.method}</span>
          </div>
          {payment.transactionId && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transaction ID:</span>
              <span className="font-mono text-xs">{payment.transactionId}</span>
            </div>
          )}
          {payment.mpesaReceiptNumber && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">M-Pesa Receipt:</span>
              <span className="font-mono text-xs">{payment.mpesaReceiptNumber}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

