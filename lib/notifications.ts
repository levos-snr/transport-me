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
  schedule: any
): Promise<void> {
  const { emailTemplates, sendEmail } = await import("./email");
  const { smsTemplates, sendSMS } = await import("./sms");
  
  const routeStr = `${route.origin} → ${route.destination}`;
  const message = `Reminder: Your trip from ${routeStr} is tomorrow at ${schedule.departureTime}. Booking Code: ${booking.bookingCode}`;
  
  await createInAppNotification(
    convex,
    userId,
    "reminder",
    "Trip Reminder",
    message,
    "booking",
    booking._id
  );
  
  if (booking.passengerEmail) {
    const email = emailTemplates.tripReminder(
      booking.bookingCode,
      routeStr,
      booking.travelDate,
      schedule.departureTime
    );
    await sendEmail(booking.passengerEmail, email.subject, email.html);
  }
  
  if (booking.passengerPhone) {
    const sms = smsTemplates.tripReminder(
      booking.bookingCode,
      routeStr,
      booking.travelDate,
      schedule.departureTime
    );
    await sendSMS(booking.passengerPhone, sms);
  }
}

