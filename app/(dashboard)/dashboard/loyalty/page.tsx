"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gift, TrendingUp, History, Star } from "lucide-react";
import { format } from "date-fns";

export default function LoyaltyPage() {
  const { user } = useUser();
  const loyalty = useQuery(
    api.loyalty.getByUser,
    user ? { userId: user.id } : "skip"
  );
  const transactions = useQuery(
    api.loyalty.getTransactions,
    user ? { userId: user.id } : "skip"
  );

  if (loyalty === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading loyalty points...</p>
        </div>
      </div>
    );
  }

  const pointsToKes = (points: number) => Math.floor((points / 500) * 100);
  const nextReward = 500 - (loyalty?.points || 0) % 500;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Loyalty Points</h1>
            <p className="text-muted-foreground">
              Earn points with every booking and redeem them for rewards
            </p>
          </div>

          {/* Points Summary */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Current Points
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{loyalty?.points || 0}</div>
                <p className="text-sm text-muted-foreground mt-2">
                  ≈ KES {pointsToKes(loyalty?.points || 0)} value
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Total Earned
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{loyalty?.totalEarned || 0}</div>
                <p className="text-sm text-muted-foreground mt-2">All time points</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5 text-blue-500" />
                  Next Reward
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{nextReward}</div>
                <p className="text-sm text-muted-foreground mt-2">
                  points until next reward
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Rewards */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Available Rewards</CardTitle>
              <CardDescription>Redeem your points for discounts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">KES 100 Discount Voucher</h3>
                    <p className="text-sm text-muted-foreground">
                      Valid for any booking
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">500 points</div>
                    <Button
                      size="sm"
                      disabled={(loyalty?.points || 0) < 500}
                      className="mt-2"
                    >
                      Redeem
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-semibold">Free Trip (up to KES 500)</h3>
                    <p className="text-sm text-muted-foreground">
                      One free trip of your choice
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">1000 points</div>
                    <Button
                      size="sm"
                      disabled={(loyalty?.points || 0) < 1000}
                      className="mt-2"
                    >
                      Redeem
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transaction History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Transaction History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {transactions && transactions.length > 0 ? (
                <div className="space-y-2">
                  {transactions.map((transaction) => (
                    <div
                      key={transaction._id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{transaction.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(transaction.createdAt), "MMM dd, yyyy HH:mm")}
                        </p>
                      </div>
                      <div
                        className={`font-semibold ${
                          transaction.type === "earned"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {transaction.type === "earned" ? "+" : "-"}
                        {transaction.points} points
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No transactions yet
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

