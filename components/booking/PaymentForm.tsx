"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Smartphone, Wallet, AlertCircle } from "lucide-react";

interface PaymentFormProps {
  amount: number;
  bookingId?: string;
  onPaymentMethodSelect: (method: string, details?: any) => void;
  isLoading?: boolean;
  defaultPhone?: string;
}

export function PaymentForm({ 
  amount, 
  bookingId,
  onPaymentMethodSelect, 
  isLoading = false,
  defaultPhone = ""
}: PaymentFormProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState(defaultPhone);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVC, setCardCVC] = useState("");
  const [cardName, setCardName] = useState("");
  const [error, setError] = useState("");

  const paymentMethods = [
    { id: "mpesa", name: "M-Pesa", icon: Smartphone, description: "Pay with M-Pesa" },
    { id: "card", name: "Credit/Debit Card", icon: CreditCard, description: "Pay with card" },
    { id: "mobile_wallet", name: "Mobile Wallet", icon: Wallet, description: "Other mobile wallets" },
  ];

  const handleSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    setError("");
  };

  const validatePaymentDetails = () => {
    if (selectedMethod === "mpesa") {
      if (!phoneNumber || phoneNumber.length < 10) {
        setError("Please enter a valid phone number");
        return false;
      }
    } else if (selectedMethod === "card") {
      if (!cardNumber || !cardExpiry || !cardCVC || !cardName) {
        setError("Please fill in all card details");
        return false;
      }
      // Basic card validation
      if (cardNumber.replace(/\s/g, "").length < 16) {
        setError("Please enter a valid card number");
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!selectedMethod) {
      setError("Please select a payment method");
      return;
    }

    if (!validatePaymentDetails()) {
      return;
    }

    setError("");

    // Prepare payment details
    const paymentDetails: any = {};
    if (selectedMethod === "mpesa") {
      paymentDetails.phone = phoneNumber;
    } else if (selectedMethod === "card") {
      paymentDetails.cardNumber = cardNumber.replace(/\s/g, "");
      paymentDetails.cardExpiry = cardExpiry;
      paymentDetails.cardCVC = cardCVC;
      paymentDetails.cardName = cardName;
    }

    // If bookingId is provided, process payment via API
    if (bookingId) {
      try {
        const response = await fetch("/api/payments/process", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            paymentMethod: selectedMethod,
            paymentDetails,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Payment processing failed");
          return;
        }

        // Payment processed successfully
        onPaymentMethodSelect(selectedMethod, paymentDetails);
      } catch (err: any) {
        setError(err.message || "Payment processing failed");
      }
    } else {
      // Direct callback (for booking flow)
      onPaymentMethodSelect(selectedMethod, paymentDetails);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Method</CardTitle>
        <CardDescription>
          Select your preferred payment method
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            return (
              <div
                key={method.id}
                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                  selectedMethod === method.id
                    ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                    : "border-border hover:border-primary/50 hover:bg-accent/50"
                }`}
                onClick={() => handleSelect(method.id)}
              >
                <div className="flex items-center gap-4">
                  <Icon className="h-6 w-6 text-muted-foreground" />
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground">{method.name}</h4>
                    <p className="text-sm text-muted-foreground">{method.description}</p>
                  </div>
                  {selectedMethod === method.id && (
                    <div className="h-4 w-4 rounded-full bg-primary"></div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Payment Details Forms */}
          {selectedMethod === "mpesa" && (
            <div className="border rounded-lg p-4 bg-muted/50">
              <Label htmlFor="phone">M-Pesa Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="254712345678"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="mt-2"
              />
              <p className="text-sm text-muted-foreground mt-2">
                You will receive an M-Pesa prompt on this number
              </p>
            </div>
          )}

          {selectedMethod === "card" && (
            <div className="border rounded-lg p-4 bg-muted/50 space-y-4">
              <div>
                <Label htmlFor="cardName">Cardholder Name</Label>
                <Input
                  id="cardName"
                  placeholder="John Doe"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, "");
                    const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
                    setCardNumber(formatted);
                  }}
                  maxLength={19}
                  className="mt-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cardExpiry">Expiry (MM/YY)</Label>
                  <Input
                    id="cardExpiry"
                    placeholder="12/25"
                    value={cardExpiry}
                    onChange={(e) => {
                      let value = e.target.value.replace(/\D/g, "");
                      if (value.length >= 2) {
                        value = value.slice(0, 2) + "/" + value.slice(2, 4);
                      }
                      setCardExpiry(value);
                    }}
                    maxLength={5}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="cardCVC">CVC</Label>
                  <Input
                    id="cardCVC"
                    placeholder="123"
                    type="password"
                    value={cardCVC}
                    onChange={(e) => setCardCVC(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    maxLength={4}
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
              <AlertCircle className="h-4 w-4" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          <div className="border-t border-border pt-4 mt-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-4">
              <span className="text-lg font-semibold text-foreground">Total Amount:</span>
              <span className="text-2xl font-bold text-primary">
                KES {amount.toLocaleString()}
              </span>
            </div>
            <Button
              onClick={handleSubmit}
              className="w-full"
              disabled={!selectedMethod || isLoading}
            >
              {isLoading ? "Processing..." : "Proceed to Payment"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

