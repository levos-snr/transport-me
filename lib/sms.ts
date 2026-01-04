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

  tripReminder: (bookingCode: string, route: string, date: string, time: string) =>
    `Kitui Travellers: Reminder - Your trip is tomorrow! Code: ${bookingCode}, Route: ${route}, Date: ${date}, Time: ${time}. Please arrive 15 mins early.`,
};

