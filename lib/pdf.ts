import jsPDF from "jspdf";
import type { Booking } from "@/types";

// Generate booking ticket PDF
export function generateBookingTicketPDF(booking: Booking, route: any, schedule: any): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Header
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("KITUI TRAVELLERS", pageWidth / 2, yPos, { align: "center" });
  yPos += 10;

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("BOOKING TICKET", pageWidth / 2, yPos, { align: "center" });
  yPos += 15;

  // Booking Code (Large)
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(`Booking Code: ${booking.bookingCode}`, pageWidth / 2, yPos, { align: "center" });
  yPos += 15;

  // Line
  doc.setLineWidth(0.5);
  doc.line(margin, yPos, pageWidth - margin, yPos);
  yPos += 10;

  // Booking Details
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  
  const details = [
    { label: "Passenger Name", value: booking.passengerName },
    { label: "Phone", value: booking.passengerPhone },
    { label: "Email", value: booking.passengerEmail },
    { label: "Route", value: `${route.origin} → ${route.destination}` },
    { label: "Travel Date", value: booking.travelDate },
    { label: "Departure Time", value: schedule.departureTime },
    { label: "Arrival Time", value: schedule.arrivalTime },
    { label: "Seat Number", value: booking.seatNumber.toString() },
    { label: "Amount Paid", value: `KES ${booking.amount.toLocaleString()}` },
    { label: "Payment Status", value: booking.paymentStatus },
    { label: "Status", value: booking.status },
  ];

  details.forEach((detail) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${detail.label}:`, margin, yPos);
    doc.setFont("helvetica", "normal");
    doc.text(detail.value, margin + 60, yPos);
    yPos += 7;
  });

  yPos += 10;

  // Important Notice
  doc.setFontSize(9);
  doc.setFont("helvetica", "italic");
  doc.text(
    "Please present this booking code at the departure point for verification.",
    margin,
    yPos,
    { maxWidth: pageWidth - 2 * margin }
  );
  yPos += 10;

  doc.text(
    "This ticket is valid only for the date and time specified above.",
    margin,
    yPos,
    { maxWidth: pageWidth - 2 * margin }
  );

  // Footer
  yPos = doc.internal.pageSize.getHeight() - 20;
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Generated on: ${new Date().toLocaleString()}`,
    pageWidth / 2,
    yPos,
    { align: "center" }
  );

  return doc;
}

// Download PDF
export function downloadBookingTicket(booking: Booking, route: any, schedule: any) {
  const doc = generateBookingTicketPDF(booking, route, schedule);
  doc.save(`booking-${booking.bookingCode}.pdf`);
}

// Print PDF
export function printBookingTicket(booking: Booking, route: any, schedule: any) {
  const doc = generateBookingTicketPDF(booking, route, schedule);
  doc.autoPrint();
  doc.output("dataurlnewwindow");
}

