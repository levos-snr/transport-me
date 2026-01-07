---
name: Production-Ready User Features Implementation
overview: Implement critical missing features for normal user flow to make the booking system production-ready, focusing on payment integration, enhanced booking management, notifications, and user experience improvements.
todos: []
---

# Production-Ready User Features Implementation Plan

## Overview

This plan addresses critical gaps in the normal user flow to make the system production-ready. Focus areas: real payment integration, enhanced booking management, comprehensive notifications, and improved user experience.

## Current State Analysis

### ✅ Already Implemented

- Basic booking flow (schedule → seat → passenger → payment → confirmation)
- PDF ticket generation with QR codes
- Basic notifications (24hr reminder, email, SMS)
- Booking cancellation (basic)
- Reviews and ratings
- Promo codes
- User dashboard with booking history
- Calendar integration

### ❌ Critical Missing Features

1. **Real Payment Integration** - Currently simulated
2. **Booking Modification** - Change date/seat
3. **Enhanced Cancellation** - Refund calculation and processing
4. **Multiple Reminder Times** - Only 24hr exists, need 3hr and 30min
5. **Enhanced Passenger Details** - Luggage, pickup/drop-off points, insurance
6. **Receipt/Invoice Generation** - Digital receipts for completed trips
7. **Saved Routes/Favorites** - Quick rebooking
8. **Loyalty Points System** - Basic points tracking and redemption
9. **Better Error Handling** - User-friendly error messages and retry logic

## Implementation Plan

### Phase 1: Critical Payment Integration (Priority 1)

#### 1.1 Real M-Pesa Integration

**Files to modify:**

- `lib/payments/mpesa.ts` - Implement actual Daraja API calls
- `app/api/payments/process/route.ts` - Connect to real M-Pesa
- `app/api/webhooks/payments/mpesa/route.ts` - Handle real callbacks

**Implementation:**

- Replace simulation with actual STK Push API calls
- Implement payment status polling for pending payments
- Add proper error handling for failed payments
- Store M-Pesa receipt numbers in payment records
- Add payment timeout handling (15 minutes)

#### 1.2 Payment Status Management

**New files:**

- `convex/payments.ts` - Add payment status update mutations
- `components/booking/PaymentStatus.tsx` - Real-time payment status component

**Features:**

- Poll payment status every 5 seconds for pending payments
- Show payment progress indicator
- Handle payment failures gracefully with retry option
- Auto-update booking status on payment confirmation

### Phase 2: Enhanced Booking Management (Priority 1)

#### 2.1 Booking Modification

**Files to create/modify:**

- `app/(dashboard)/dashboard/bookings/[bookingId]/edit/page.tsx` - Booking modification page
- `convex/bookings.ts` - Add `modify` mutation
- `components/booking/ModifyBookingForm.tsx` - Modification form component

**Features:**

- Change travel date (with availability check)
- Change seat selection
- Modify passenger details
- Calculate modification fees based on policy
- Show available alternatives when modifying

**Schema updates:**

- Add `modificationHistory` array to bookings table
- Track modification fees separately

#### 2.2 Enhanced Cancellation with Refunds

**Files to modify:**

- `convex/bookings.ts` - Enhance `cancel` mutation
- `convex/payments.ts` - Enhance `processRefund` mutation
- `components/booking/CancellationModal.tsx` - Enhanced cancellation UI

**Features:**

- Calculate refund amount based on cancellation policy:
- Free cancellation >24hrs before departure
- 50% refund 12-24hrs before
- No refund <12hrs before
- Show refund calculation before cancellation
- Process refunds automatically to original payment method
- Track refund status and timeline
- Send refund confirmation notifications

**Cancellation Policy Implementation:**

```typescript
// In lib/constants.ts - already defined, need to use it
CANCELLATION_POLICY = {
  FULL_REFUND_HOURS: 24,
  PARTIAL_REFUND_HOURS: 12,
  NO_REFUND_HOURS: 2,
  PARTIAL_REFUND_PERCENTAGE: 50,
}
```



### Phase 3: Comprehensive Notifications (Priority 1)

#### 3.1 Multiple Reminder Times

**Files to modify:**

- `convex/notifications.ts` - Add scheduled reminder functions
- `lib/notifications.ts` - Add reminder templates
- Create scheduled job/cron for reminders

**Reminder Schedule:**

- 24 hours before: Trip reminder with full details
- 3 hours before: Final reminder with boarding instructions
- 30 minutes before: Last call notification

**Implementation:**

- Use Convex scheduled functions or external cron (Vercel Cron)
- Check bookings daily and send appropriate reminders
- Allow users to customize reminder preferences

#### 3.2 Enhanced Notification Templates

**Files to modify:**

- `lib/email.ts` - Add new email templates
- `lib/sms.ts` - Add new SMS templates

**New Templates:**

- Pre-trip reminder (24hr, 3hr, 30min)
- Booking modification confirmation
- Cancellation confirmation with refund details
- Refund processed notification
- Payment failure notification with retry link

### Phase 4: Enhanced Passenger Details (Priority 2)

#### 4.1 Extended Booking Form

**Files to modify:**

- `components/booking/BookingForm.tsx` - Add new fields
- `lib/validations.ts` - Update validation schema
- `convex/schema.ts` - Add new fields to bookings table

**New Fields:**

- Luggage information (standard vs extra)
- Pickup point selection (if multiple boarding points)
- Drop-off point selection (if multiple destinations)
- Travel insurance option (add-on)
- Emergency contact (already exists, ensure it's saved)

**Schema Updates:**

```typescript
// Add to bookings table
luggageType: v.optional(v.union(v.literal("standard"), v.literal("extra"))),
pickupPoint: v.optional(v.string()),
dropOffPoint: v.optional(v.string()),
insuranceIncluded: v.optional(v.boolean()),
insuranceAmount: v.optional(v.number()),
```



#### 4.2 Route Pickup/Drop-off Points

**Files to modify:**

- `convex/schema.ts` - Add pickup/dropoff points to routes
- `components/booking/PickupSelector.tsx` - New component

**Features:**

- Define multiple pickup points per route
- Define multiple drop-off points per route
- Show points on booking form
- Calculate fare differences if applicable

### Phase 5: Receipt & Invoice Generation (Priority 2)

#### 5.1 Digital Receipt Generation

**Files to create:**

- `lib/receipt.ts` - Receipt generation utility
- `components/booking/ReceiptView.tsx` - Receipt display component
- `app/(dashboard)/dashboard/bookings/[bookingId]/receipt/page.tsx` - Receipt page

**Features:**

- Generate tax invoice/receipt for completed trips
- Include VAT breakdown (16% in Kenya)
- Include all payment details and transaction IDs
- Download as PDF
- Email receipt automatically after trip completion
- Show in booking history

**Receipt Format:**

- Company details (Kitui Travellers)
- Receipt number
- Passenger details
- Trip details
- Payment breakdown (base fare, fees, insurance, VAT)
- Payment method and transaction ID
- Date and time

### Phase 6: Saved Routes & Quick Rebooking (Priority 2)

#### 6.1 Saved Routes Feature

**Files to create:**

- `convex/savedRoutes.ts` - Saved routes mutations/queries
- `app/(dashboard)/dashboard/saved-routes/page.tsx` - Saved routes page
- `components/routes/SavedRouteCard.tsx` - Saved route component

**Schema:**

```typescript
savedRoutes: defineTable({
  userId: v.string(),
  routeId: v.id("routes"),
  nickname: v.optional(v.string()), // e.g., "Home Route"
  createdAt: v.number(),
})
  .index("by_user", ["userId"])
  .index("by_route", ["routeId"])
```

**Features:**

- Save frequently used routes
- Quick rebook from saved routes
- Show average price for saved routes
- One-click booking from saved routes

#### 6.2 Quick Rebook Feature

**Files to modify:**

- `app/(dashboard)/dashboard/bookings/[bookingId]/page.tsx` - Add rebook button
- `app/(public)/book/[routeId]/page.tsx` - Pre-fill form from previous booking

**Features:**

- "Rebook This Journey" button on completed trips
- Pre-fill all passenger details
- Pre-select same seat preference
- Skip to seat selection step

### Phase 7: Basic Loyalty Points System (Priority 2)

#### 7.1 Points Tracking

**Files to create:**

- `convex/loyalty.ts` - Loyalty points mutations/queries
- `app/(dashboard)/dashboard/loyalty/page.tsx` - Loyalty dashboard
- `components/loyalty/LoyaltyPointsCard.tsx` - Points display component

**Schema:**

```typescript
loyaltyPoints: defineTable({
  userId: v.string(),
  points: v.number(),
  totalEarned: v.number(),
  totalRedeemed: v.number(),
  lastUpdated: v.number(),
})
  .index("by_user", ["userId"])

loyaltyTransactions: defineTable({
  userId: v.string(),
  type: v.union(v.literal("earned"), v.literal("redeemed"), v.literal("expired")),
  points: v.number(),
  description: v.string(),
  relatedBookingId: v.optional(v.id("bookings")),
  createdAt: v.number(),
})
  .index("by_user", ["userId"])
```

**Points Earning Rules:**

- Book a trip: 50 points
- Complete a trip: 25 points
- Leave a review: 10 points
- Refer a friend: 100 points (when they complete first booking)

**Points Redemption:**

- 500 points = KSh 100 discount voucher
- 1000 points = Free trip (up to KSh 500 value)

#### 7.2 Points Integration

**Files to modify:**

- `app/(public)/book/[routeId]/page.tsx` - Show points earned
- `components/booking/PaymentForm.tsx` - Allow points redemption
- `convex/bookings.ts` - Award points on booking completion

**Features:**

- Show points balance in dashboard
- Allow points redemption during payment
- Display points earned after booking
- Points history in loyalty dashboard

### Phase 8: Error Handling & User Experience (Priority 3)

#### 8.1 Enhanced Error Handling

**Files to modify:**

- All booking flow components - Add proper error boundaries
- `components/ui/ErrorBoundary.tsx` - Global error boundary
- `lib/errors.ts` - Error handling utilities

**Features:**

- User-friendly error mes
- User-friesages
- Retry mechanisms for failed operations
- Payment retry with different methods
- Network error handling with offline detection
- Loading states for all async operations

#### 8.2 Booking Flow Improvements

**Files to modify:**

- `app/(public)/book/[routeId]/page.tsx` - Add progress indicator
- `components/booking/BookingProgress.tsx` - Progress stepper component

**Features:**

- Visual progress indicator (1/5, 2/5, etc.)
- Save booking draft (localStorage)
- Resume incomplete bookings
- Seat reservation timer (10 minutes)
- Better mobile responsiveness

## Database Schema Updates

### New Tables

1. `savedRoutes` - User saved routes
2. `loyaltyPoints` - User points balance
3. `loyaltyTransactions` - Points history

### Schema Modifications

1. `bookings` table - Add:

- `luggageType`, `pickupPoint`, `dropOffPoint`
- `insuranceIncluded`, `insuranceAmount`
- `modificationHistory` (array)
- `modificationFee` (number)

2. `routes` table - Add:

- `pickupPoints` (array of strings)
- `dropOffPoints` (array of strings)

3. `payments` table - Already has most fields, ensure:

- `mpesaReceiptNumber` is properly used
- `failureReason` is populated on failures

## API Routes to Create/Modify

### New Routes

- `POST /api/bookings/[bookingId]/modify` - Modify booking
- `POST /api/bookings/[bookingId]/cancel` - Enhanced cancellation
- `GET /api/bookings/[bookingId]/receipt` - Get receipt
- `POST /api/loyalty/redeem` - Redeem points
- `GET /api/saved-routes` - Get saved routes
- `POST /api/saved-routes` - Save route

### Modified Routes

- `POST /api/payments/process` - Real M-Pesa integration
- `POST /api/webhooks/payments/mpesa` - Real webhook handling

## Testing Checklist

### Payment Integration

- [ ] M-Pesa STK Push works in sandbox
- [ ] Payment webhook receives callbacks
- [ ] Payment status updates correctly
- [ ] Failed payments show proper errors
- [ ] Payment timeout releases seats

### Booking Management

- [ ] Can modify booking date
- [ ] Can modify seat selection
- [ ] Modification fees calculated correctly
- [ ] Cancellation refunds calculated correctly
- [ ] Refunds processed to original payment method

### Notifications

- [ ] 24hr reminder sent
- [ ] 3hr reminder sent
- [ ] 30min reminder sent
- [ ] Modification notifications sent
- [ ] Cancellation notifications sent

### User Experience

- [ ] Saved routes work
- [ ] Quick rebook pre-fills correctly
- [ ] Loyalty points earned on booking
- [ ] Points redemption works
- [ ] Receipt generation works
- [ ] Error messages are user-friendly

## Implementation Order (Urgent Timeline)

### Week 1: Critical Features

1. **Day 1-2**: Real M-Pesa payment integration
2. **Day 3-4**: Enhanced cancellation with refunds
3. **Day 5**: Multiple reminder notifications

### Week 2: User Experience

4. **Day 1-2**: Booking modification feature
5. **Day 3**: Enhanced passenger details (luggage, pickup points)
6. **Day 4**: Receipt generation
7. **Day 5**: Saved routes and quick rebook

### Week 3: Loyalty & Polish

8. **Day 1-2**: Basic loyalty points system
9. **Day 3**: Error handling improvements
10. **Day 4-5**: Testing and bug fixes

## Files Summary

### New Files to Create (~25 files)

- Payment: `components/booking/PaymentStatus.tsx`
- Booking: `components/booking/ModifyBookingForm.tsx`, `components/booking/CancellationModal.tsx`, `components/booking/ReceiptView.tsx`, `components/booking/PickupSelector.tsx`
- Loyalty: `convex/loyalty.ts`, `app/(dashboard)/dashboard/loyalty/page.tsx`, `components/loyalty/LoyaltyPointsCard.tsx`
- Saved Routes: `convex/savedRoutes.ts`, `app/(dashboard)/dashboard/saved-routes/page.tsx`, `components/routes/SavedRouteCard.tsx`
- Receipt: `lib/receipt.ts`, `app/(dashboard)/dashboard/bookings/[bookingId]/receipt/page.tsx`
- Errors: `components/ui/ErrorBoundary.tsx`, `lib/errors.ts`

### Files to Modify (~15 files)

- Payment integration files
- Booking flow components
- Notification system
- Schema definitions
- API routes

## Success Metrics

- Payment success rate >95%
- Booking modification usage >10%
- Cancellation refund processing <24hrs