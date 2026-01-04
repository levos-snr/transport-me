# Testing Checklist - Kitui Travellers Booking System

## ✅ Configuration Status

### Environment Setup
- [ ] `.env.local` file created with all required variables
- [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` configured
- [ ] `CLERK_SECRET_KEY` configured
- [ ] `NEXT_PUBLIC_CONVEX_URL` configured
- [ ] Optional: Email/SMS/Payment API keys (for production)

### Convex Setup
- [ ] Convex initialized (`npx convex dev`)
- [ ] Convex project created and connected
- [ ] Schema deployed to Convex
- [ ] API types generated (`convex/_generated/api.d.ts`)

### Dependencies
- [x] All npm packages installed
- [x] TypeScript compilation passes
- [x] Build completes successfully

## 🧪 Testing Steps

### 1. Build Test
```bash
pnpm run build
```
**Expected**: Build completes without errors

### 2. Development Server
```bash
pnpm dev
```
**Expected**: Server starts on http://localhost:3000

### 3. Public Pages (No Login Required)

#### Homepage (`/`)
- [ ] Page loads without errors
- [ ] Navigation links work
- [ ] Search bar visible
- [ ] Features section displays

#### Routes Page (`/routes`)
- [ ] Page loads
- [ ] Routes display (if any exist)
- [ ] Search/filter functionality works
- [ ] Route cards clickable

#### About Page (`/about`)
- [ ] Page loads
- [ ] Content displays correctly

#### Contact Page (`/contact`)
- [ ] Page loads
- [ ] Contact form displays

#### FAQ Page (`/faq`)
- [ ] Page loads
- [ ] FAQ items expandable

### 4. Authentication

#### Sign Up
- [ ] Click "Sign Up" button
- [ ] Clerk sign-up modal opens
- [ ] Can create new account
- [ ] Redirects after sign-up

#### Sign In
- [ ] Click "Sign In" button
- [ ] Clerk sign-in modal opens
- [ ] Can sign in with existing account
- [ ] Redirects after sign-in

#### Sign Out
- [ ] Sign out button works
- [ ] User is logged out
- [ ] Redirects to homepage

### 5. User Dashboard (`/dashboard`)

#### Access
- [ ] Requires authentication
- [ ] Redirects to sign-in if not logged in
- [ ] Dashboard loads after login

#### Features
- [ ] Displays user bookings
- [ ] Shows "No bookings" if empty
- [ ] Booking cards display correctly
- [ ] Can view booking details
- [ ] Can cancel bookings (if allowed)

### 6. Booking Flow (`/book/[routeId]`)

#### Step 1: Select Schedule
- [ ] Page loads with route details
- [ ] Schedules display for selected date
- [ ] Can select a schedule
- [ ] Vehicle details show (if available)

#### Step 2: Select Seats
- [ ] Seat selection interface displays
- [ ] Can select seats
- [ ] Selected seats highlighted
- [ ] Can proceed to next step

#### Step 3: Passenger Details
- [ ] Form displays
- [ ] Can enter passenger information
- [ ] Can add multiple passengers
- [ ] Promo code input works (if implemented)
- [ ] Price summary updates

#### Step 4: Payment
- [ ] Payment method selection works
- [ ] M-Pesa option available
- [ ] Card payment option available (if configured)
- [ ] Payment instructions display
- [ ] Can complete payment flow

#### Step 5: Confirmation
- [ ] Booking confirmation displays
- [ ] Booking code generated
- [ ] QR code displays (if implemented)
- [ ] Can download ticket PDF
- [ ] Email/SMS sent (if configured)

### 7. Staff Dashboard (`/staff`)

#### Access
- [ ] Requires staff role
- [ ] Shows staff dashboard if authorized
- [ ] Shows access denied if not authorized

#### Features
- [ ] Today's bookings widget
- [ ] Revenue summary
- [ ] Manage bookings page
- [ ] Route management
- [ ] Schedule management
- [ ] Reports page

### 8. Admin Dashboard (`/admin`)

#### Access
- [ ] Requires admin role
- [ ] Shows admin dashboard if authorized
- [ ] Shows access denied if not authorized

#### Features
- [ ] Analytics dashboard
- [ ] Staff management
- [ ] System settings
- [ ] Audit logs
- [ ] Financial reports

### 9. API Endpoints

#### Clerk Webhook (`/api/webhooks/clerk`)
- [ ] Webhook endpoint exists
- [ ] Can receive webhook events
- [ ] User sync works

#### Payment Webhooks
- [ ] Stripe webhook (`/api/webhooks/payments/stripe`) exists
- [ ] M-Pesa webhook configured (if implemented)

### 10. Error Handling

#### Network Errors
- [ ] Handles Convex connection errors gracefully
- [ ] Shows appropriate error messages
- [ ] Retry mechanisms work

#### Authentication Errors
- [ ] Handles expired sessions
- [ ] Redirects to sign-in when needed
- [ ] Shows clear error messages

#### Validation Errors
- [ ] Form validation works
- [ ] Error messages display
- [ ] Can correct and resubmit

## 🐛 Common Issues & Fixes

### Issue: "Module not found: Can't resolve '@/convex/_generated/api'"
**Fix**: Run `npx convex dev` to generate types

### Issue: "Convex client not configured"
**Fix**: Add `NEXT_PUBLIC_CONVEX_URL` to `.env.local`

### Issue: "Clerk authentication errors"
**Fix**: Check Clerk keys in `.env.local` and Clerk dashboard

### Issue: Build fails with TypeScript errors
**Fix**: Run `pnpm exec tsc --noEmit` to see specific errors

### Issue: Pages show "Loading..." indefinitely
**Fix**: Check Convex connection and query syntax

## 📝 Notes

- All optional services (email, SMS, payments) work in fallback mode without API keys
- Development mode logs actions to console instead of sending emails/SMS
- Payment can be simulated without actual gateway integration
- Convex can work with local development deployment

## ✅ Final Checklist

- [ ] All public pages load
- [ ] Authentication works
- [ ] User dashboard functional
- [ ] Booking flow complete
- [ ] Staff features accessible (with staff role)
- [ ] Admin features accessible (with admin role)
- [ ] No console errors
- [ ] No build errors
- [ ] TypeScript compilation passes

