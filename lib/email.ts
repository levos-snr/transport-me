// Email service using SendGrid
let sgMail: any = null;

try {
  sgMail = require("@sendgrid/mail");
  if (process.env.SENDGRID_API_KEY) {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  }
} catch (error) {
  // SendGrid not available, will use fallback
  console.log("SendGrid not available, using fallback");
}

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<boolean> {
  if (!sgMail || !process.env.SENDGRID_API_KEY) {
    console.log("Email (SendGrid not configured):", { to, subject });
    // In development, just log the email
    if (process.env.NODE_ENV === "development") {
      console.log("Email content:", html);
    }
    return false;
  }

  try {
    const msg = {
      to,
      from: process.env.FROM_EMAIL || "noreply@kituitravellers.co.ke",
      subject,
      text: text || html.replace(/<[^>]*>/g, ""),
      html,
    };

    await sgMail.send(msg);
    return true;
  } catch (error) {
    console.error("SendGrid error:", error);
    return false;
  }
}

// Email templates
export const emailTemplates = {
  bookingConfirmation: (bookingCode: string, route: string, date: string, time: string) => ({
    subject: "Booking Confirmation - Kitui Travellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Booking Confirmed!</h2>
        <p>Your booking has been successfully confirmed.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Booking Code:</strong> <span style="font-family: monospace; font-size: 24px; font-weight: bold;">${bookingCode}</span></p>
          <p><strong>Route:</strong> ${route}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Time:</strong> ${time}</p>
        </div>
        <p>Please present this booking code at the departure point for verification.</p>
        <p>Thank you for choosing Kitui Travellers!</p>
      </div>
    `,
  }),

  paymentConfirmation: (bookingCode: string, amount: number) => ({
    subject: "Payment Confirmed - Kitui Travellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10b981;">Payment Confirmed</h2>
        <p>Your payment has been successfully processed.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Booking Code:</strong> ${bookingCode}</p>
          <p><strong>Amount Paid:</strong> KES ${amount.toLocaleString()}</p>
        </div>
        <p>Thank you for your payment!</p>
      </div>
    `,
  }),

  tripReminder: (bookingCode: string, route: string, date: string, time: string) => ({
    subject: "Trip Reminder - Kitui Travellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f59e0b;">Trip Reminder</h2>
        <p>This is a reminder that your trip is scheduled for tomorrow.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Booking Code:</strong> ${bookingCode}</p>
          <p><strong>Route:</strong> ${route}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Departure Time:</strong> ${time}</p>
        </div>
        <p>Please arrive at least 15 minutes before departure time.</p>
      </div>
    `,
  }),
};

