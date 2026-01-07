// Notification utilities

import { api } from "@/convex/_generated/api";
import type { ConvexReactClient } from "convex/react";

// Send email notification using SendGrid
export async function sendEmailNotification(
  to: string,
  subject: string,
  body: string,
  html?: string
): Promise<boolean> {
  const { sendEmail } = await import("./email");
  return await sendEmail(to, subject, html || body, body);
}

// Send SMS notification using Twilio
export async function sendSMSNotification(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  const { sendSMS } = await import("./sms");
  return await sendSMS(phoneNumber, message);
}

// Create in-app notification via Convex
export async function createInAppNotification(
  convex: ConvexReactClient,
  userId: string,
  type: "booking" | "payment" | "cancellation" | "reminder" | "system",
  title: string,
  message: string,
  relatedEntityType: string,
  relatedEntityId: string
): Promise<void> {
  try {
    await convex.mutation(api.notifications.create, {
      userId,
      type,
      title,
      message,
      relatedEntityType,
      relatedEntityId,
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
}

// Send booking confirmation notifications
export async function sendBookingConfirmation(
  convex: ConvexReactClient,
  userId: string,
  booking: any,
  route: any,
  schedule: any
): Promise<void> {
  const { emailTemplates, sendEmail } = await import("./email");
  const { smsTemplates, sendSMS } = await import("./sms");
  
  const routeStr = `${route.origin} → ${route.destination}`;
  
  // In-app notification
  await createInAppNotification(
    convex,
    userId,
    "booking",
    "Booking Confirmed",
    `Your booking ${booking.bookingCode} for ${routeStr} on ${booking.travelDate} at ${schedule.departureTime} has been confirmed.`,
    "booking",
    booking._id
  );
  
  // Email notification
  if (booking.passengerEmail) {
    const email = emailTemplates.bookingConfirmation(
      booking.bookingCode,
      routeStr,
      booking.travelDate,
      schedule.departureTime
    );
    await sendEmail(booking.passengerEmail, email.subject, email.html);
  }
  
  // SMS notification
  if (booking.passengerPhone) {
    const sms = smsTemplates.bookingConfirmation(
      booking.bookingCode,
      routeStr,
      booking.travelDate
    );
    await sendSMS(booking.passengerPhone, sms);
  }
}

// Send payment confirmation
export async function sendPaymentConfirmation(
  convex: ConvexReactClient,
  userId: string,
  booking: any,
  amount: number
): Promise<void> {
  const { emailTemplates, sendEmail } = await import("./email");
  const { smsTemplates, sendSMS } = await import("./sms");
  
  const message = `Payment of KES ${amount.toLocaleString()} for booking ${booking.bookingCode} has been confirmed.`;
  
  await createInAppNotification(
    convex,
    userId,
    "payment",
    "Payment Confirmed",
    message,
    "booking",
    booking._id
  );
  
  if (booking.passengerEmail) {
    const email = emailTemplates.paymentConfirmation(booking.bookingCode, amount);
    await sendEmail(booking.passengerEmail, email.subject, email.html);
  }
  
  if (booking.passengerPhone) {
    const sms = smsTemplates.paymentConfirmation(booking.bookingCode, amount);
    await sendSMS(booking.passengerPhone, sms);
  }
}

// Send trip reminder (24 hours before)
export async function sendTripReminder(
  convex: ConvexReactClient,
  userId: string,
  booking: any,
  route: any,
  schedule: any,
  hoursBefore: number = 24
): Promise<void> {
  const { emailTemplates, sendEmail } = await import("./email");
  const { smsTemplates, sendSMS } = await import("./sms");
  
  const routeStr = `${route.origin} → ${route.destination}`;
  let title = "Trip Reminder";
  let message = `Reminder: Your trip from ${routeStr} is tomorrow at ${schedule.departureTime}. Booking Code: ${booking.bookingCode}`;
  
  if (hoursBefore === 3) {
    title = "Final Reminder - Trip Starting Soon";
    message = `Your trip from ${routeStr} departs in 3 hours (${schedule.departureTime}). Please arrive 15 minutes early. Booking Code: ${booking.bookingCode}`;
  } else if (hoursBefore === 0.5) {
    title = "Last Call - Boarding Soon";
    message = `⚠️ FINAL BOARDING CALL: Your bus departs in 30 minutes! Location: ${route.departureLocation || route.origin}. Booking Code: ${booking.bookingCode}`;
  }
  
  await createInAppNotification(
    convex,
    userId,
    "reminder",
    title,
    message,
    "booking",
    booking._id
  );
  
  if (booking.passengerEmail) {
    const email = emailTemplates.tripReminder(
      booking.bookingCode,
      routeStr,
      booking.travelDate,
      schedule.departureTime,
      hoursBefore
    );
    await sendEmail(booking.passengerEmail, email.subject, email.html);
  }
  
  if (booking.passengerPhone) {
    const sms = smsTemplates.tripReminder(
      booking.bookingCode,
      routeStr,
      booking.travelDate,
      schedule.departureTime,
      hoursBefore
    );
    await sendSMS(booking.passengerPhone, sms);
  }
}

// Send booking modification confirmation
export async function sendModificationConfirmation(
  convex: ConvexReactClient,
  userId: string,
  booking: any,
  route: any,
  schedule: any,
  changes: any,
  modificationFee: number
): Promise<void> {
  const { emailTemplates, sendEmail } = await import("./email");
  const { smsTemplates, sendSMS } = await import("./sms");
  
  const routeStr = `${route.origin} → ${route.destination}`;
  const message = `Your booking ${booking.bookingCode} has been modified.${modificationFee > 0 ? ` Modification fee: KES ${modificationFee.toLocaleString()}.` : ""}`;
  
  await createInAppNotification(
    convex,
    userId,
    "booking",
    "Booking Modified",
    message,
    "booking",
    booking._id
  );
  
  if (booking.passengerEmail) {
    const email = emailTemplates.bookingModification(
      booking.bookingCode,
      routeStr,
      changes,
      modificationFee
    );
    await sendEmail(booking.passengerEmail, email.subject, email.html);
  }
  
  if (booking.passengerPhone) {
    const sms = smsTemplates.bookingModification(booking.bookingCode, modificationFee);
    await sendSMS(booking.passengerPhone, sms);
  }
}

// Send cancellation confirmation with refund details
export async function sendCancellationConfirmation(
  convex: ConvexReactClient,
  userId: string,
  booking: any,
  route: any,
  refundAmount: number,
  canRefund: boolean
): Promise<void> {
  const { emailTemplates, sendEmail } = await import("./email");
  const { smsTemplates, sendSMS } = await import("./sms");
  
  const routeStr = `${route.origin} → ${route.destination}`;
  const message = canRefund
    ? `Your booking ${booking.bookingCode} has been cancelled. Refund of KES ${refundAmount.toLocaleString()} will be processed within 3-5 business days.`
    : `Your booking ${booking.bookingCode} has been cancelled.`;
  
  await createInAppNotification(
    convex,
    userId,
    "cancellation",
    "Booking Cancelled",
    message,
    "booking",
    booking._id
  );
  
  if (booking.passengerEmail) {
    const email = emailTemplates.bookingCancellation(
      booking.bookingCode,
      routeStr,
      refundAmount,
      canRefund
    );
    await sendEmail(booking.passengerEmail, email.subject, email.html);
  }
  
  if (booking.passengerPhone) {
    const sms = smsTemplates.bookingCancellation(booking.bookingCode, refundAmount, canRefund);
    await sendSMS(booking.passengerPhone, sms);
  }
}

// Send refund processed notification
export async function sendRefundProcessed(
  convex: ConvexReactClient,
  userId: string,
  booking: any,
  refundAmount: number
): Promise<void> {
  const { emailTemplates, sendEmail } = await import("./email");
  const { smsTemplates, sendSMS } = await import("./sms");
  
  const message = `Your refund of KES ${refundAmount.toLocaleString()} for booking ${booking.bookingCode} has been processed and will be credited to your account within 3-5 business days.`;
  
  await createInAppNotification(
    convex,
    userId,
    "payment",
    "Refund Processed",
    message,
    "booking",
    booking._id
  );
  
  if (booking.passengerEmail) {
    const email = emailTemplates.refundProcessed(booking.bookingCode, refundAmount);
    await sendEmail(booking.passengerEmail, email.subject, email.html);
  }
  
  if (booking.passengerPhone) {
    const sms = smsTemplates.refundProcessed(booking.bookingCode, refundAmount);
    await sendSMS(booking.passengerPhone, sms);
  }
}

