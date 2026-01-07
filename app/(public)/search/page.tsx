"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { ConvexProvider } from "convex/react";
import { convex } from "@/lib/convex";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Calendar, MapPin, User, Phone, Mail, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { QRCode } from "@/components/booking/QRCode";
import { useUser } from "@clerk/nextjs";
import posthog from "posthog-js";

function BookingSearchContent() {
  const { user, isSignedIn } = useUser();
  const [bookingCode, setBookingCode] = useState("");
  const [searchedCode, setSearchedCode] = useState("");
  
  const booking = useQuery(
    api.bookings.getByCode,
    searchedCode ? { bookingCode: searchedCode } : "skip"
  );

  const handleSearch = () => {
    if (!bookingCode.trim()) {
      alert("Please enter a booking code");
      return;
    }
    const code = bookingCode.toUpperCase().trim();
    setSearchedCode(code);

    // PostHog: Track booking search
    posthog.capture("booking_searched", {
      booking_code: code,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case "pending":
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case "cancelled":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-blue-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-xl font-bold text-foreground">Kitui Travellers</span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              <Link href="/routes">
                <Button variant="ghost" className="hidden sm:inline-flex">Routes</Button>
              </Link>
              {isSignedIn ? (
                <Link href="/dashboard">
                  <Button variant="outline">Dashboard</Button>
                </Link>
              ) : (
                <Link href="/sign-in">
                  <Button variant="outline">Sign In</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Search Your Booking</h1>
            <p className="text-muted-foreground">
              Enter your booking code to view booking details and status
            </p>
          </div>

          {/* Search Form */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Enter Booking Code</CardTitle>
              <CardDescription>
                Your booking code was sent to your email and SMS after booking
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter booking code (e.g., ABC12345)"
                  value={bookingCode}
                  onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  className="flex-1"
                />
                <Button onClick={handleSearch}>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Booking Results */}
          {searchedCode && (
            <>
              {booking === undefined ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Searching...</p>
                  </CardContent>
                </Card>
              ) : booking ? (
                <div className="space-y-6">
                  {/* Booking Status */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>Booking Status</CardTitle>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Travel Date</p>
                            <p className="font-semibold">
                              {format(new Date(booking.travelDate), "MMM dd, yyyy")}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Passenger</p>
                            <p className="font-semibold">{booking.passengerName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Phone</p>
                            <p className="font-semibold">{booking.passengerPhone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-sm text-muted-foreground">Email</p>
                            <p className="font-semibold">{booking.passengerEmail}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* QR Code */}
                  <QRCode bookingCode={booking.bookingCode} size={200} />

                  {/* Actions */}
                  {isSignedIn && booking.userId === user?.id && (
                    <Card>
                      <CardContent className="pt-6">
                        <Link href={`/dashboard/bookings/${booking._id}`}>
                          <Button className="w-full">
                            View Full Details
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  )}

                  {!isSignedIn && (
                    <Card>
                      <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground mb-4 text-center">
                          Sign in to view full booking details and manage your booking
                        </p>
                        <Link href="/sign-in">
                          <Button className="w-full">Sign In</Button>
                        </Link>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <XCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">
                      Booking not found. Please check your booking code and try again.
                    </p>
                    <Button variant="outline" onClick={() => setSearchedCode("")}>
                      Try Again
                    </Button>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingSearchPage() {
  return (
    <ConvexProvider client={convex}>
      <BookingSearchContent />
    </ConvexProvider>
  );
}

