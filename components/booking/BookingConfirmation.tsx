"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Copy, Download, Calendar, Share2 } from "lucide-react";
import { useState } from "react";
import { QRCode } from "./QRCode";
import { downloadBookingTicket, printBookingTicket } from "@/lib/pdf";
import type { Booking } from "@/types";

interface BookingConfirmationProps {
  booking: Booking;
  route?: any;
  schedule?: any;
}

export function BookingConfirmation({ booking, route, schedule }: BookingConfirmationProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(booking.bookingCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6">
      <Card className="border-primary/20 bg-primary/5 dark:bg-primary/10">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-2xl text-primary">
            Booking Confirmed!
          </CardTitle>
          <CardDescription className="text-lg">
            Your booking has been successfully created
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-card rounded-lg p-6 border-2 border-dashed border-border">
              <div className="text-center mb-4">
                <p className="text-sm text-muted-foreground mb-2">Your Booking Code</p>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <p className="text-3xl sm:text-4xl font-bold text-foreground font-mono">
                    {booking.bookingCode}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyCode}
                    className="ml-2"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                {copied && (
                  <p className="text-sm text-primary mt-2">Copied to clipboard!</p>
                )}
              </div>
            </div>
            
            <QRCode bookingCode={booking.bookingCode} size={180} />
          </div>

          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
              <span className="text-muted-foreground">Passenger Name:</span>
              <span className="font-medium text-foreground">{booking.passengerName}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
              <span className="text-muted-foreground">Phone:</span>
              <span className="font-medium text-foreground">{booking.passengerPhone}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
              <span className="text-muted-foreground">Email:</span>
              <span className="font-medium text-foreground">{booking.passengerEmail}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
              <span className="text-muted-foreground">Travel Date:</span>
              <span className="font-medium text-foreground">{booking.travelDate}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
              <span className="text-muted-foreground">Seat Number:</span>
              <span className="font-medium text-foreground">{booking.seatNumber}</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
              <span className="text-muted-foreground">Amount Paid:</span>
              <span className="font-medium text-primary">
                KES {booking.amount.toLocaleString()}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
              <span className="text-muted-foreground">Status:</span>
              <span className={`font-medium ${
                booking.status === "confirmed" ? "text-primary" : "text-warning"
              }`}>
                {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
              </span>
            </div>
          </div>

          <div className="bg-accent/50 border border-accent rounded-lg p-4">
            <p className="text-sm text-accent-foreground">
              <strong>Important:</strong> Please present this booking code at the departure point
              for payment verification before your journey.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {route && schedule && (
              <>
                <Button
                  onClick={() => downloadBookingTicket(booking, route, schedule)}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
                <Button
                  onClick={() => printBookingTicket(booking, route, schedule)}
                  variant="outline"
                  className="w-full"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Print Ticket
                </Button>
              </>
            )}
            <Button
              onClick={() => {
                const url = `${window.location.origin}/dashboard?booking=${booking.bookingCode}`;
                navigator.share?.({
                  title: `Booking ${booking.bookingCode}`,
                  text: `My booking code: ${booking.bookingCode}`,
                  url,
                }).catch(() => {
                  navigator.clipboard.writeText(url);
                  alert("Booking link copied to clipboard!");
                });
              }}
              variant="outline"
              className="w-full"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button
              onClick={() => {
                // Add to calendar (iCal format)
                const startDate = new Date(`${booking.travelDate}T${schedule?.departureTime || "08:00"}`);
                const endDate = new Date(startDate.getTime() + (route?.duration || 480) * 60000);
                const icsContent = [
                  "BEGIN:VCALENDAR",
                  "VERSION:2.0",
                  "BEGIN:VEVENT",
                  `DTSTART:${startDate.toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
                  `DTEND:${endDate.toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
                  `SUMMARY:Trip: ${route?.origin || ""} → ${route?.destination || ""}`,
                  `DESCRIPTION:Booking Code: ${booking.bookingCode}`,
                  "END:VEVENT",
                  "END:VCALENDAR",
                ].join("\n");
                const blob = new Blob([icsContent], { type: "text/calendar" });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = `booking-${booking.bookingCode}.ics`;
                link.click();
              }}
              variant="outline"
              className="w-full"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Add to Calendar
            </Button>
            <Button className="w-full sm:col-span-2" onClick={() => window.location.href = "/dashboard"}>
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

