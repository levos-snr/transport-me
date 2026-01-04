# Integration Guide

This guide explains how to set up and configure the third-party services integrated into the Kitui Travellers booking system.

## Email Service - SendGrid

### Setup
1. Create a SendGrid account at https://sendgrid.com
2. Generate an API key from Settings > API Keys
3. Add the API key to `.env.local`:
   ```
   SENDGRID_API_KEY=your_api_key_here
   FROM_EMAIL=noreply@kituitravellers.co.ke
   ```

### Usage
The email service is automatically used by the notification system. Email templates are defined in `lib/email.ts`.

## SMS Service - Twilio

### Setup
1. Create a Twilio account at https://twilio.com
2. Get your Account SID and Auth Token from the dashboard
3. Purchase a phone number
4. Add credentials to `.env.local`:
   ```
   TWILIO_ACCOUNT_SID=your_account_sid
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

### Usage
SMS notifications are automatically sent for booking confirmations, payment confirmations, and trip reminders.

## Payment Gateway - M-Pesa (Safaricom Daraja API)

### Setup
1. Register for Safaricom Daraja API at https://developer.safaricom.co.ke
2. Create an app and get Consumer Key and Consumer Secret
3. Get your Shortcode and Passkey
4. Add credentials to `.env.local`:
   ```
   MPESA_CONSUMER_KEY=your_consumer_key
   MPESA_CONSUMER_SECRET=your_consumer_secret
   MPESA_SHORTCODE=your_shortcode
   MPESA_PASSKEY=your_passkey
   ```

### Webhook Configuration
1. Set up webhook endpoint: `https://your-domain.com/api/webhooks/payments/mpesa`
2. Configure in Daraja API dashboard

### Testing
Use Safaricom's sandbox environment for testing. Update the API URLs in `lib/payments/mpesa.ts` for production.

## Payment Gateway - Stripe

### Setup
1. Create a Stripe account at https://stripe.com
2. Get your API keys from the dashboard
3. Add credentials to `.env.local`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

### Webhook Configuration
1. Set up webhook endpoint: `https://your-domain.com/api/webhooks/payments/stripe`
2. Subscribe to `payment_intent.succeeded` event
3. Copy the webhook signing secret to `.env.local`

### Testing
Use Stripe's test mode for development. Test cards are available in Stripe documentation.

## Implementation Notes

### Email/SMS Fallback
If services are not configured, the system will log notifications to the console instead of failing. This allows development without service credentials.

### Payment Gateway Selection
The system supports multiple payment methods. Users can choose their preferred method during checkout. The payment flow handles each method appropriately.

### Webhook Security
- M-Pesa: Verify webhook signatures (implement in production)
- Stripe: Webhook signatures are verified automatically using the webhook secret

### Production Checklist
- [ ] Configure all service credentials
- [ ] Set up webhook endpoints
- [ ] Test payment flows in sandbox/test mode
- [ ] Switch to production credentials
- [ ] Monitor webhook logs
- [ ] Set up error alerting

## Alternative Services

### Email Alternatives
- AWS SES
- Mailgun
- Nodemailer (with SMTP)

### SMS Alternatives
- Africa's Talking
- Safaricom SMS API
- AWS SNS

### Payment Alternatives
- Flutterwave
- Pesapal
- PayPal

To use alternatives, update the respective files in `lib/email.ts`, `lib/sms.ts`, or `lib/payments/`.

