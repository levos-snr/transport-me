"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Smartphone, Wallet } from "lucide-react";

interface PaymentFormProps {
  amount: number;
  onPaymentMethodSelect: (method: string) => void;
  isLoading?: boolean;
}

export function PaymentForm({ amount, onPaymentMethodSelect, isLoading }: PaymentFormProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>("");

  const paymentMethods = [
    { id: "mpesa", name: "M-Pesa", icon: Smartphone, description: "Pay with M-Pesa" },
    { id: "card", name: "Credit/Debit Card", icon: CreditCard, description: "Pay with card" },
    { id: "mobile_wallet", name: "Mobile Wallet", icon: Wallet, description: "Other mobile wallets" },
  ];

  const handleSelect = (methodId: string) => {
    setSelectedMethod(methodId);
  };

  const handleSubmit = () => {
    if (selectedMethod) {
      onPaymentMethodSelect(selectedMethod);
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

