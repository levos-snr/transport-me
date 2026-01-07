"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Loader2, CheckCircle2, AlertCircle, Route } from "lucide-react";
import { useState } from "react";
import { ViewSwitcher } from "@/components/admin/ViewSwitcher";

export default function SeedRoutesPage() {
  const seedRoutes = useMutation(api.seedRoutes.seedRoutes);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; count?: number } | null>(null);

  const handleSeed = async () => {
    if (!confirm("This will add all Kitui routes to the database. Continue?")) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await seedRoutes({});
      setResult({
        success: true,
        message: response.message,
        count: response.count,
      });
    } catch (error: any) {
      setResult({
        success: false,
        message: error.message || "Failed to seed routes",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Seed Routes Database</h1>
          <ViewSwitcher />
        </div>

        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Populate Routes Database
            </CardTitle>
            <CardDescription>
              Add all production-ready Kitui routes to the database. This includes:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Major intercounty routes (Nairobi, Mombasa, Machakos, etc.)</li>
                <li>Intracounty routes within Kitui County</li>
                <li>Routes from Mwingi, Mutomo, and other major towns</li>
                <li>Realistic fares, distances, and travel times</li>
              </ul>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result && (
              <div
                className={`p-4 rounded-lg flex items-start gap-3 ${
                  result.success
                    ? "bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800"
                    : "bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800"
                }`}
              >
                {result.success ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
                )}
                <div>
                  <p
                    className={`font-medium ${
                      result.success
                        ? "text-green-900 dark:text-green-100"
                        : "text-red-900 dark:text-red-100"
                    }`}
                  >
                    {result.success ? "Success!" : "Error"}
                  </p>
                  <p
                    className={`text-sm mt-1 ${
                      result.success
                        ? "text-green-700 dark:text-green-300"
                        : "text-red-700 dark:text-red-300"
                    }`}
                  >
                    {result.message}
                    {result.count && ` (${result.count} routes added)`}
                  </p>
                </div>
              </div>
            )}

            <Button
              onClick={handleSeed}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Seeding Routes...
                </>
              ) : (
                <>
                  <Database className="h-4 w-4 mr-2" />
                  Seed Routes Database
                </>
              )}
            </Button>

            <div className="text-sm text-muted-foreground space-y-2">
              <p className="font-medium">Note:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>This operation will add routes but will not delete existing ones</li>
                <li>If routes already exist, duplicates may be created</li>
                <li>You can manage routes after seeding from the Routes management page</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

