---
name: Complete User Booking System
overview: Implement a complete end-to-end user booking experience from viewing routes/buses, booking tickets, editing bookings, to payment completion. This includes enhancing route discovery, adding booking management features, and improving the overall user journey.
todos: []
---

# Complete User Booking System Implementation

## Overview

Enhance the user-facing booking system to provide a complete, production-ready experience from route discovery through booking management and payment.

## Current State Analysis

### What Exists

- Basic route listing page (`app/(public)/routes/page.tsx`)
- Complete booking flow (`app/(public)/book/[routeId]/page.tsx`) with steps: date → schedule → seats → details → payment → confirmation
- User dashboard with booking list (`app/(dashboard)/dashboard/page.tsx`)
- Booking cancellation functionality
- Payment form with method selection (M-Pesa, Card, Mobile Wallet)
- Booking confirmation with QR code and PDF download

### What's Missing

1. Booking detail page (404 when clicking "View Details")
2. Edit/modify booking functionality
3. Route page enhancements (show schedules, vehicle info)
4. Homepage route search functionality
5. Better route filtering and sorting
6. Real payment gateway integration (currently simulated)
7. Booking search by code on homepage

## Implementation Plan

### 1. Booking Detail Page

**File**: `app/(dashboard)/dashboard/bookings/[bookingId]/page.tsx`

- Create booking detail page showing:
- Full booking information (route, schedule, passenger details, seats)
- Payment status and method
- Booking timeline/history
- Actions: Edit, Cancel, Download PDF, Print
- QR code for verification
- Use `api.bookings.getById` query
- Fetch related route and schedule data
- Show edit button only for pending/confirmed bookings

### 2. Edit Booking Functionality

**Files**:

- `app/(dashboard)/dashboard/bookings/[bookingId]/edit/page.tsx` (new)
- `convex/bookings.ts` (add `update` mutation)

**Features**:

- Allow editing:
- Travel date (if schedule available)
- Schedule/time slot
- Seat selection (if seats available)
- Passenger details (name, phone, email)
- Number of seats (with restrictions)
- Validation:
- Cannot edit if booking is cancelled/completed
- Cannot change to unavailable seats
- Cannot change date if less than X hours before departure
- Recalculate amount if seats/route changes
- Show edit history/audit trail

**Convex Mutation**:

```typescript
export const update = mutation({
  args: {
    bookingId: v.id("bookings"),
    scheduleId: v.optional(v.id("schedules")),
    travelDate: v.optional(v.string()),
    seatNumber: v.optional(v.number()),
    numberOfSeats: v.optional(v.number()),
    passengerName: v.optional(v.string()),
    passengerPhone: v.optional(v.string()),
    passengerEmail: v.optional(v.string()),
    passengers: v.optional(v.array(...)),
  },
  handler: async (ctx, args) => {
    // Validate booking can be edited
    // Release old seats if changed
    // Reserve new seats if changed
    // Update booking with new data
    // Recalculate amount if needed
  }
});
```



### 3. Enhanced Route Discovery

**File**: `app/(public)/routes/page.tsx`**Enhancements**:

- Show available schedules for each route (next 3-7 days)
- Display vehicle type and capacity
- Show seat availability in real-time
- Add filters:
- Price range slider
- Vehicle type (matatu, bus, van)
- Amenities (AC, WiFi, etc.)
- Departure time range
- Add sorting:
- Price (low to high, high to low)
- Duration (shortest first)
- Departure time
- Quick book button that pre-selects route

### 4. Route Detail Page

**File**: `app/(public)/routes/[routeId]/page.tsx` (new)

- Show full route information:
- Origin → Destination with stops
- Distance, duration, fare
- Available schedules (calendar view)
- Vehicle information
- Amenities
- Route map/stops visualization
- Show upcoming schedules in a calendar grid
- Click schedule to go directly to booking with pre-filled data
- Show seat availability for each schedule

### 5. Homepage Route Search

**File**: `app/page.tsx`

- Implement functional search form:
- Origin and destination dropdowns (from available routes)
- Date picker
- Number of passengers
- Search button redirects to routes page with filters applied
- Show featured/popular routes
- Show recent bookings (if authenticated)
- Quick booking widget

### 6. Payment Integration Enhancement

**Files**:

- `app/api/payments/process/route.ts` (new)
- `components/booking/PaymentForm.tsx` (enhance)

**Features**:

- Integrate with payment gateway (M-Pesa API, Stripe, or similar)
- Handle payment callbacks/webhooks
- Show payment status in real-time
- Payment retry functionality
- Refund processing (for cancellations)
- Payment history in booking details

**Payment Flow**:

1. User selects payment method
2. Redirect to payment gateway or show payment form
3. Process payment via API
4. Update booking status on success
5. Send confirmation email/SMS

### 7. Booking Search by Code

**File**: `app/(public)/search/page.tsx` (new)

- Public page for searching bookings by code
- Show booking status and details (limited info for security)
- Allow re-sending confirmation email
- Show QR code for verification
- Link to full booking page if user is authenticated and owns booking

### 8. Enhanced User Dashboard

**File**: `app/(dashboard)/dashboard/page.tsx`**Improvements**:

- Better booking cards with route visualization
- Quick actions (Edit, Cancel, View Details)
- Filter by status, date range
- Search by booking code
- Upcoming trips section
- Past trips section
- Statistics (total bookings, total spent, etc.)

### 9. Booking Management Components

**Files**:

- `components/booking/EditBookingForm.tsx` (new)
- `components/booking/BookingDetailCard.tsx` (new)
- `components/routes/RouteScheduleCard.tsx` (new)

**EditBookingForm**:

- Reusable form for editing bookings
- Pre-fills with current booking data
- Validates changes
- Shows price difference if applicable

**BookingDetailCard**:

- Displays all booking information in a card
- Shows status badges
- Action buttons (Edit, Cancel, Download)

**RouteScheduleCard**:

- Shows schedule information
- Seat availability indicator
- Quick book button

### 10. Convex Queries/Mutations Updates

**New Queries**:

- `routes.getSchedules` - Get all schedules for a route with availability
- `bookings.getEditable` - Get bookings that can be edited
- `schedules.getAvailableSeats` - Get available seats for a schedule

**New Mutations**:

- `bookings.update` - Update booking details
- `bookings.changeSchedule` - Change booking schedule
- `bookings.changeSeats` - Change seat selection

## Implementation Order

1. **Phase 1: Core Booking Management**

- Create booking detail page
- Add edit booking mutation
- Create edit booking page

2. **Phase 2: Route Discovery Enhancement**

- Enhance routes page with schedules
- Create route detail page
- Add filters and sorting

3. **Phase 3: Search and Discovery**

- Implement homepage search
- Create booking search page
- Enhance user dashboard

4. **Phase 4: Payment Integration**

- Set up payment API routes
- Integrate payment gateway
- Add payment status tracking

## Technical Considerations

- **Seat Management**: When editing bookings, ensure seats are properly released and reserved
- **Payment Refunds**: Handle refunds when bookings are cancelled or modified
- **Validation**: Strict validation for edit operations (time limits, availability)
- **Error Handling**: Comprehensive error messages for all operations
- **Loading States**: Proper loading indicators during async operations
- **Responsive Design**: All new pages must be mobile-friendly

## Files to Create/Modify

**New Files**:

- `app/(dashboard)/dashboard/bookings/[bookingId]/page.tsx`
- `app/(dashboard)/dashboard/bookings/[bookingId]/edit/page.tsx`
- `app/(public)/routes/[routeId]/page.tsx`
- `app/(public)/search/page.tsx`
- `app/api/payments/process/route.ts`
- `components/booking/EditBookingForm.tsx`
- `components/booking/BookingDetailCard.tsx`
- `components/routes/RouteScheduleCard.tsx`

**Modified Files**:

- `app/page.tsx`
- `app/(public)/routes/page.tsx`
- `app/(dashboard)/dashboard/page.tsx`
- `convex/bookings.ts`
- `convex/routes.ts`
- `convex/schedules.ts`