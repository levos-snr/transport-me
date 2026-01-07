"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import { formatReceiptHTML, generateReceipt, generateReceiptNumber, type ReceiptData } from "@/lib/receipt";
import { downloadBookingTicket } from "@/lib/pdf";

interface ReceiptViewProps {
  booking: any;
  route: any;
  schedule: any;
  payment?: any;
}

export function ReceiptView({ booking, route, schedule, payment }: ReceiptViewProps) {
  if (!booking || !route || !schedule) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">Receipt data not available</p>
        </CardContent>
      </Card>
    );
  }

  const receiptData: ReceiptData = {
    receiptNumber: generateReceiptNumber(booking.bookingCode),
    bookingCode: booking.bookingCode,
    passengerName: booking.passengerName,
    passengerPhone: booking.passengerPhone,
    passengerEmail: booking.passengerEmail,
    route: {
      origin: route.origin,
      destination: route.destination,
      distance: route.distance,
      duration: route.duration,
    },
    schedule: {
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
    },
    travelDate: booking.travelDate,
    seatNumber: booking.seatNumber,
    numberOfSeats: booking.numberOfSeats,
    amount: booking.amount,
    discountAmount: booking.discountAmount,
    modificationFee: booking.modificationFee,
    insuranceAmount: booking.insuranceAmount,
    paymentMethod: booking.paymentMethod || payment?.method || "N/A",
    transactionId: payment?.transactionId,
    mpesaReceiptNumber: payment?.mpesaReceiptNumber,
    createdAt: booking.createdAt,
    completedAt: booking.completedAt || payment?.completedAt,
  };

  const receipt = generateReceipt(receiptData);
  const receiptHTML = formatReceiptHTML(receiptData, receipt);

  const handleDownload = () => {
    const blob = new Blob([receiptHTML], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${receiptData.receiptNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(receiptHTML);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Receipt / Invoice</CardTitle>
            <CardDescription>Receipt No: {receiptData.receiptNumber}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className="receipt-content"
          dangerouslySetInnerHTML={{ __html: receiptHTML }}
        />
      </CardContent>
    </Card>
  );
}

