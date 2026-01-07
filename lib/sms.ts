// SMS service using Twilio
let twilio: any = null;
let twilioClient: any = null;

try {
  twilio = require("twilio");
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (error) {
  // Twilio not available, will use fallback
  console.log("Twilio not available, using fallback");
}

export async function sendSMS(
  to: string,
  message: string
): Promise<boolean> {
  if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
    console.log("SMS (Twilio not configured):", { to, message });
    return false;
  }

  try {
    // Format phone number (add country code if missing)
    let phoneNumber = to.replace(/\s/g, "");
    if (!phoneNumber.startsWith("+")) {
      if (phoneNumber.startsWith("0")) {
        phoneNumber = "+254" + phoneNumber.substring(1);
      } else {
        phoneNumber = "+254" + phoneNumber;
      }
    }

    await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });

    return true;
  } catch (error) {
    console.error("Twilio error:", error);
    return false;
  }
}

// SMS templates
export const smsTemplates = {
  bookingConfirmation: (bookingCode: string, route: string, date: string) =>
    `Kitui Travellers: Your booking is confirmed! Code: ${bookingCode}, Route: ${route}, Date: ${date}. Present this code at departure.`,

  paymentConfirmation: (bookingCode: string, amount: number) =>
    `Kitui Travellers: Payment confirmed for booking ${bookingCode}. Amount: KES ${amount.toLocaleString()}. Thank you!`,

  tripReminder: (bookingCode: string, route: string, date: string, time: string, hoursBefore: number = 24) => {
    if (hoursBefore === 3) {
      return `Kitui Travellers: FINAL REMINDER - Your trip departs in 3 hours (${time}). Code: ${bookingCode}, Route: ${route}. Please arrive 15 mins early.`;
    } else if (hoursBefore === 0.5) {
      return `Kitui Travellers: ⚠️ LAST CALL - Bus departs in 30 mins! Code: ${bookingCode}, Route: ${route}. Please proceed to boarding point immediately!`;
    }
    return `Kitui Travellers: Reminder - Your trip is tomorrow! Code: ${bookingCode}, Route: ${route}, Date: ${date}, Time: ${time}. Please arrive 15 mins early.`;
  },

  bookingModification: (bookingCode: string, modificationFee: number) =>
    `Kitui Travellers: Your booking ${bookingCode} has been modified.${modificationFee > 0 ? ` Modification fee: KES ${modificationFee.toLocaleString()}.` : ""} Check app for details.`,

  bookingCancellation: (bookingCode: string, refundAmount: number, canRefund: boolean) =>
    canRefund
      ? `Kitui Travellers: Booking ${bookingCode} cancelled. Refund of KES ${refundAmount.toLocaleString()} will be processed within 3-5 days.`
      : `Kitui Travellers: Booking ${bookingCode} has been cancelled.`,

  refundProcessed: (bookingCode: string, refundAmount: number) =>
    `Kitui Travellers: Refund of KES ${refundAmount.toLocaleString()} for booking ${bookingCode} has been processed. Will be credited within 3-5 business days.`,

  paymentFailure: (bookingCode: string, amount: number) =>
    `Kitui Travellers: Payment failed for booking ${bookingCode} (KES ${amount.toLocaleString()}). Your seat is reserved. Please retry payment in the app.`,
};

