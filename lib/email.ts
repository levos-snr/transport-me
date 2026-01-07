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

  tripReminder: (bookingCode: string, route: string, date: string, time: string, hoursBefore: number = 24) => {
    let subject = "Trip Reminder - Kitui Travellers";
    let title = "Trip Reminder";
    let urgency = "";
    
    if (hoursBefore === 3) {
      subject = "Final Reminder - Trip Starting Soon";
      title = "Final Reminder - Trip Starting Soon";
      urgency = '<p style="color: #dc2626; font-weight: bold;">Your trip departs in 3 hours!</p>';
    } else if (hoursBefore === 0.5) {
      subject = "⚠️ LAST CALL - Boarding Soon";
      title = "⚠️ LAST CALL - Boarding Soon";
      urgency = '<p style="color: #dc2626; font-weight: bold; font-size: 18px;">⚠️ FINAL BOARDING CALL: Your bus departs in 30 minutes!</p>';
    }

    return {
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #f59e0b;">${title}</h2>
          ${urgency}
          <p>This is a reminder about your upcoming trip.</p>
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Booking Code:</strong> ${bookingCode}</p>
            <p><strong>Route:</strong> ${route}</p>
            <p><strong>Date:</strong> ${date}</p>
            <p><strong>Departure Time:</strong> ${time}</p>
          </div>
          <p>Please arrive at least 15 minutes before departure time.</p>
          ${hoursBefore === 0.5 ? '<p style="color: #dc2626;"><strong>Please proceed to the boarding point immediately!</strong></p>' : ''}
        </div>
      `,
    };
  },

  bookingModification: (bookingCode: string, route: string, changes: any, modificationFee: number) => ({
    subject: "Booking Modified - Kitui Travellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Booking Modified</h2>
        <p>Your booking has been successfully modified.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Booking Code:</strong> ${bookingCode}</p>
          <p><strong>Route:</strong> ${route}</p>
          ${modificationFee > 0 ? `<p><strong>Modification Fee:</strong> KES ${modificationFee.toLocaleString()}</p>` : ''}
        </div>
        <p>Your updated booking details have been saved. Please check your booking in the app.</p>
      </div>
    `,
  }),

  bookingCancellation: (bookingCode: string, route: string, refundAmount: number, canRefund: boolean) => ({
    subject: "Booking Cancelled - Kitui Travellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Booking Cancelled</h2>
        <p>Your booking has been cancelled.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Booking Code:</strong> ${bookingCode}</p>
          <p><strong>Route:</strong> ${route}</p>
          ${canRefund ? `<p><strong>Refund Amount:</strong> KES ${refundAmount.toLocaleString()}</p>
          <p style="color: #059669;">Your refund will be processed within 3-5 business days to your original payment method.</p>` : '<p style="color: #dc2626;">No refund available for this cancellation.</p>'}
        </div>
        <p>We're sorry to see you cancel. We hope to serve you again in the future.</p>
      </div>
    `,
  }),

  refundProcessed: (bookingCode: string, refundAmount: number) => ({
    subject: "Refund Processed - Kitui Travellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10b981;">Refund Processed</h2>
        <p>Your refund has been successfully processed.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Booking Code:</strong> ${bookingCode}</p>
          <p><strong>Refund Amount:</strong> KES ${refundAmount.toLocaleString()}</p>
        </div>
        <p>The refund will be credited to your original payment method within 3-5 business days.</p>
      </div>
    `,
  }),

  paymentFailure: (bookingCode: string, amount: number, retryUrl: string) => ({
    subject: "Payment Failed - Kitui Travellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Payment Failed</h2>
        <p>Unfortunately, your payment could not be processed.</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Booking Code:</strong> ${bookingCode}</p>
          <p><strong>Amount:</strong> KES ${amount.toLocaleString()}</p>
        </div>
        <p>Your seat is still reserved. Please complete your payment:</p>
        <p><a href="${retryUrl}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Retry Payment</a></p>
      </div>
    `,
  }),
};

