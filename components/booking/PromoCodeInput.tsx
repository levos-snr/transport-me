"use client";

import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tag, CheckCircle, XCircle, Loader2 } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface PromoCodeInputProps {
  routeId?: Id<"routes">;
  amount: number;
  onPromoApplied: (discount: number, finalAmount: number, promoCode: string) => void;
  onPromoRemoved: () => void;
}

export function PromoCodeInput({ routeId, amount, onPromoApplied, onPromoRemoved }: PromoCodeInputProps) {
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    discount?: number;
    finalAmount?: number;
    reason?: string;
  } | null>(null);

  const validatePromo = useQuery(
    api.promotions.validate,
    code && code.length >= 3 && !appliedCode
      ? { code, routeId: routeId || undefined, amount }
      : "skip"
  );

  useEffect(() => {
    if (validatePromo && !appliedCode && code) {
      setValidationResult(validatePromo);
      if (validatePromo.valid && validatePromo.discount !== undefined) {
        const finalCode = code.toUpperCase();
        setAppliedCode(finalCode);
        onPromoApplied(
          validatePromo.discount,
          validatePromo.finalAmount || amount,
          finalCode
        );
      }
    }
  }, [validatePromo, code, appliedCode, amount]);

  const handleRemove = () => {
    setCode("");
    setAppliedCode(null);
    setValidationResult(null);
    onPromoRemoved();
  };

  const isLoading = validatePromo === undefined && code.length >= 3;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-3">
          <label className="block text-sm font-medium">Promo Code (Optional)</label>
          {appliedCode ? (
            <div className="flex items-center justify-between p-3 bg-primary/10 border border-primary/20 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium text-primary">{appliedCode}</p>
                  <p className="text-sm text-muted-foreground">
                    Discount: KES {validationResult?.discount?.toLocaleString()}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleRemove}>
                <XCircle className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Tag className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setValidationResult(null);
                  }}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                    }
                  }}
                  placeholder="Enter promo code"
                  className="pl-10"
                />
              </div>
            </div>
          )}
          
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Validating...
            </div>
          )}
          
          {validationResult && !validationResult.valid && !appliedCode && (
            <p className="text-sm text-destructive flex items-center gap-1">
              <XCircle className="h-4 w-4" />
              {validationResult.reason || "Invalid promo code"}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
