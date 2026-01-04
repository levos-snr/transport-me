# Setup Guide - Step by Step

This guide will help you set up and test the Kitui Travellers booking system.

## Step 1: Install Dependencies

```bash
cd /home/levos_snr/Dev/transport
pnpm install
```

## Step 2: Initialize Convex

Convex needs to be initialized to generate the API types. Run:

```bash
npx convex dev
```

This will:
1. Prompt you to login (or create an account)
2. Create a new Convex project
3. Generate the `convex/_generated/api.d.ts` file
4. Deploy your schema and functions

**Note**: If you can't run this interactively, you can:
1. Create a Convex account at https://convex.dev
2. Create a new project
3. Get your deployment URL
4. Add it to `.env.local` as `NEXT_PUBLIC_CONVEX_URL`

## Step 3: Configure Clerk

1. Create a Clerk account at https://clerk.com
2. Create a new application
3. Get your API keys from the dashboard
4. Add to `.env.local`:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   ```

## Step 4: Create Environment File

Create `.env.local` in the project root:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_key_here
CLERK_SECRET_KEY=your_secret_here
CLERK_WEBHOOK_SECRET=your_webhook_secret_here

# Convex
NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
CONVEX_DEPLOY_KEY=your_deploy_key_here

# Email (Optional - for production)
SENDGRID_API_KEY=your_sendgrid_key
FROM_EMAIL=noreply@kituitravellers.co.ke

# SMS (Optional - for production)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# Payments (Optional - for production)
MPESA_CONSUMER_KEY=your_mpesa_key
MPESA_CONSUMER_SECRET=your_mpesa_secret
MPESA_SHORTCODE=your_shortcode
MPESA_PASSKEY=your_passkey

STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 5: Test the Build

```bash
pnpm run build
```

This should complete without errors. If there are errors, they will be shown.

## Step 6: Run Development Server

```bash
pnpm dev
```

Open http://localhost:3000 in your browser.

## Step 7: Test Features

### Public Features (No Login Required)
1. Visit homepage - should load
2. View routes - `/routes` should show routes
3. Try booking flow - `/book/[routeId]` should work

### Authentication
1. Click "Sign Up" - should open Clerk sign-up
2. Create an account
3. Sign in

### User Dashboard
1. After signing in, visit `/dashboard`
2. Should show your bookings (empty initially)

### Staff Features (Requires Staff Role)
1. Admin needs to assign staff role in Convex
2. Visit `/staff` - should show staff dashboard
3. Manage bookings and routes

### Admin Features (Requires Admin Role)
1. Admin needs to assign admin role in Convex
2. Visit `/admin` - should show admin dashboard
3. View analytics, manage staff, system settings

## Troubleshooting

### "Module not found: Can't resolve '@/convex/_generated/api'"
- Run `npx convex dev` to generate the types
- Or manually create the file (placeholder provided)

### "Convex client not configured"
- Add `NEXT_PUBLIC_CONVEX_URL` to `.env.local`
- Restart the dev server

### "Clerk authentication errors"
- Check that Clerk keys are in `.env.local`
- Verify the keys are correct in Clerk dashboard

### Build errors
- Check TypeScript errors: `pnpm run build`
- Fix any import issues
- Ensure all dependencies are installed

## Next Steps

1. **Initialize Convex**: Run `npx convex dev` to set up the database
2. **Configure Services**: Add API keys for email, SMS, payments (optional for testing)
3. **Test Booking Flow**: Create a test route and try booking
4. **Set Up Webhooks**: Configure webhooks in service dashboards
5. **Deploy**: Deploy to Vercel or your preferred platform

## Development Mode

The system works in development mode without all services configured:
- Email/SMS will log to console instead of sending
- Payments can be simulated
- Convex can use local development deployment

This allows you to develop and test without production credentials.

