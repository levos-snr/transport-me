"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Ban, Home, ArrowLeft, Shield } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export default function ForbiddenPage() {
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-destructive/10 p-4">
              <Ban className="h-12 w-12 text-destructive" />
            </div>
          </div>
          <CardTitle className="text-3xl">Access Forbidden</CardTitle>
          <CardDescription className="text-base mt-2">
            You don't have the required permissions to access this resource. 
            {!isSignedIn && " Please sign in with an authorized account."}
            {isSignedIn && " Contact your administrator if you believe this is an error."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isSignedIn ? (
            <>
              <Button asChild className="w-full gap-2">
                <Link href="/dashboard">
                  <Shield className="h-4 w-4" />
                  Go to Dashboard
                </Link>
              </Button>
              <Button 
                variant="outline" 
                className="w-full gap-2" 
                onClick={() => window.history.back()}
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </Button>
            </>
          ) : (
            <>
              <Button asChild className="w-full gap-2">
                <Link href="/sign-in">
                  Sign In
                </Link>
              </Button>
              <div className="flex gap-3">
                <Button asChild variant="outline" className="flex-1 gap-2">
                  <Link href="/">
                    <Home className="h-4 w-4" />
                    Home
                  </Link>
                </Button>
                <Button 
                  variant="ghost" 
                  className="flex-1 gap-2" 
                  onClick={() => window.history.back()}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Go Back
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

