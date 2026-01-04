---
name: Kitui Travellers Booking System
overview: Complete implementation plan for Kitui Travellers Online Booking Management System using Next.js, React, Convex DB, and Clerk Auth, covering user booking flows, staff management, admin controls, payment integration, and multi-language support.
todos:
  - id: setup-dependencies
    content: "Install and configure core dependencies: Convex, Clerk, form libraries, validation, and UI utilities"
    status: completed
  - id: convex-schema
    content: Create Convex database schema with tables for routes, schedules, bookings, users, and auditLogs
    status: completed
    dependencies:
      - setup-dependencies
  - id: clerk-auth
    content: Set up Clerk authentication with role-based access control (user, staff, admin) and auth routes
    status: completed
    dependencies:
      - setup-dependencies
  - id: public-routes
    content: Implement public route viewing page with filtering and route details display
    status: completed
    dependencies:
      - convex-schema
  - id: booking-flow
    content: "Build complete booking flow: schedule selection, seat selection, passenger details, payment, and confirmation with unique booking code generation"
    status: completed
    dependencies:
      - convex-schema
      - clerk-auth
  - id: user-dashboard
    content: Create user dashboard for viewing booking history, active bookings, and profile management
    status: completed
    dependencies:
      - booking-flow
  - id: staff-dashboard
    content: Implement staff dashboard with booking management (view, search, update, cancel) and route management (add, edit, activate/deactivate routes and schedules)
    status: completed
    dependencies:
      - convex-schema
      - clerk-auth
  - id: admin-dashboard
    content: Build admin dashboard with system overview, staff management (create accounts, assign roles), and full system management capabilities
    status: completed
    dependencies:
      - staff-dashboard
  - id: payment-integration
    content: Integrate payment gateway (M-Pesa, cards, mobile wallets) with payment processing functions and webhook handlers
    status: completed
    dependencies:
      - booking-flow
  - id: realtime-seats
    content: Implement real-time seat availability using Convex subscriptions to prevent overbooking
    status: completed
    dependencies:
      - convex-schema
      - booking-flow
  - id: i18n-support
    content: Add internationalization support for English and Swahili with language switcher and localized formats
    status: completed
    dependencies:
      - public-routes
  - id: security-audit
    content: "Implement security measures: input validation, audit logging, rate limiting, and HTTPS enforcement"
    status: completed
    dependencies:
      - admin-dashboard
  - id: ui-components
    content: Create reusable UI component library (buttons, forms, cards, modals) and booking-specific components
    status: completed
    dependencies:
      - setup-dependencies
  - id: performance-optimization
    content: Optimize performance with SSR, code splitting, image optimization, and caching strategies
    status: completed
    dependencies:
      - ui-components
      - booking-flow
---

# Kitui Travellers Online Booking Management System - Implementation Plan

## 1. Project Setup & Dependencies

### 1.1 Core Dependencies

- **Next.js 16.1.1** (App Router) - Already installed
- **React 19.2.3** - Already installed
- **Convex** - Database and backend functions
- **Clerk** - Authentication and authorization
- **Additional packages needed:**
- `@clerk/nextjs` - Clerk integration
- `convex` - Convex SDK
- `zod` - Schema validation
- `date-fns` - Date handling
- `react-hook-form` - Form management
- `@hookform/resolvers` - Form validation
- `lucide-react` - Icons
- `clsx` / `tailwind-merge` - Styling utilities

### 1.2 Project Structure

```javascript
transport/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth routes (sign-in, sign-up)
│   ├── (public)/                 # Public routes
│   │   ├── routes/               # Route viewing
│   │   └── book/                 # Booking flow
│   ├── (dashboard)/              # Protected routes
│   │   ├── dashboard/            # User dashboard
│   │   ├── staff/                # Staff dashboard
│   │   └── admin/                # Admin dashboard
│   ├── api/                      # API routes (if needed)
│   ├── layout.tsx                # Root layout with ClerkProvider
│   └── page.tsx                  # Homepage
├── convex/                       # Convex backend
│   ├── schema.ts                 # Database schema
│   ├── routes.ts                 # Route management functions
│   ├── bookings.ts               # Booking functions
│   ├── users.ts                  # User management
│   └── payments.ts               # Payment processing
├── components/                    # React components
│   ├── ui/                       # UI components (buttons, cards, etc.)
│   ├── booking/                  # Booking-specific components
│   ├── routes/                   # Route display components
│   └── dashboard/                # Dashboard components
├── lib/                          # Utilities
│   ├── convex.ts                 # Convex client setup
│   ├── clerk.ts                  # Clerk utilities
│   ├── utils.ts                  # General utilities
│   └── validations.ts            # Zod schemas
└── types/                        # TypeScript types
    └── index.ts                  # Shared types
```



## 2. Database Schema (Convex)

### 2.1 Core Tables

**`convex/schema.ts`** will define:

- **routes** - Matatu routes
- `_id`: Id
- `origin`: string
- `destination`: string
- `distance`: number (km)
- `duration`: number (minutes)
- `fare`: number (KES)
- `stops`: string[] (intermediate stops)
- `amenities`: string[] (AC, WiFi, etc.)
- `isActive`: boolean
- `createdAt`: number
- `updatedAt`: number
- **schedules** - Route schedules
- `_id`: Id
- `routeId`: Id<"routes">
- `departureTime`: string (HH:mm format)
- `arrivalTime`: string
- `availableSeats`: number
- `totalSeats`: number
- `date`: string (YYYY-MM-DD)
- `isActive`: boolean
- **bookings** - User bookings
- `_id`: Id
- `userId`: string (Clerk user ID)
- `routeId`: Id<"routes">
- `scheduleId`: Id<"schedules">
- `bookingCode`: string (unique, generated)
- `passengerName`: string
- `passengerPhone`: string
- `passengerEmail`: string
- `seatNumber`: number
- `travelDate`: string
- `status`: "pending" | "confirmed" | "cancelled" | "completed"
- `paymentStatus`: "pending" | "paid" | "failed"
- `paymentMethod`: string | null
- `amount`: number
- `createdAt`: number
- `updatedAt`: number
- **users** - Extended user profiles (linked to Clerk)
- `_id`: Id
- `clerkUserId`: string (Clerk user ID)
- `role`: "user" | "staff" | "admin"
- `fullName`: string
- `phone`: string
- `email`: string
- `createdAt`: number
- **auditLogs** - System audit trail
- `_id`: Id
- `userId`: string
- `action`: string
- `entityType`: string
- `entityId`: string
- `details`: object
- `timestamp`: number

## 3. Authentication & Authorization (Clerk)

### 3.1 Clerk Setup

- Configure Clerk in `app/layout.tsx` with `<ClerkProvider>`
- Set up middleware for route protection
- Create role-based access control:
- **Public**: View routes, book tickets (no auth required)
- **User**: View own bookings, profile
- **Staff**: Manage bookings, add routes
- **Admin**: Full system access, manage staff

### 3.2 Auth Routes

- `app/(auth)/sign-in/[[...sign-in]]/page.tsx` - Sign in page
- `app/(auth)/sign-up/[[...sign-up]]/page.tsx` - Sign up page
- `app/(auth)/layout.tsx` - Auth layout wrapper

### 3.3 User Profile Sync

- On Clerk user creation, sync to Convex `users` table
- Store role information in Convex (separate from Clerk metadata)

## 4. User Features (Public & Authenticated)

### 4.1 Homepage (`app/page.tsx`)

- Hero section with company branding
- Quick route search form
- Featured routes display
- Call-to-action for booking

### 4.2 Route Viewing (`app/(public)/routes/page.tsx`)

- Display all active routes
- Filter by origin, destination, amenities
- Show route details: distance, duration, fare, stops
- Link to booking flow

### 4.3 Booking Flow (`app/(public)/book/[routeId]/page.tsx`)

**Step 1: Select Schedule**

- Show available schedules for selected route
- Display date picker
- Show seat availability in real-time
- Filter by departure time

**Step 2: Select Seat**

- Visual seat map (if applicable) or seat selection
- Show occupied/available seats
- Select number of seats

**Step 3: Passenger Details**

- Form: Name, Phone, Email
- Travel date confirmation
- Review booking summary

**Step 4: Payment**

- Payment method selection (M-Pesa, Card, Mobile Wallet)
- Integration with payment gateway
- Payment processing

**Step 5: Confirmation**

- Display unique booking code
- Booking details summary
- Email/SMS notification (if implemented)
- Option to print/download ticket

### 4.4 User Dashboard (`app/(dashboard)/dashboard/page.tsx`)

- View booking history
- View active bookings
- Booking code lookup
- Cancel bookings (if allowed)
- Profile management

## 5. Staff Features

### 5.1 Staff Dashboard (`app/(dashboard)/staff/page.tsx`)

- Overview statistics
- Recent bookings
- Quick actions

### 5.2 Manage Bookings (`app/(dashboard)/staff/bookings/page.tsx`)

- List all bookings with filters
- Search by booking code, passenger name, phone
- View booking details
- Update booking status
- Cancel bookings
- Export booking data

### 5.3 Add/Manage Routes (`app/(dashboard)/staff/routes/page.tsx`)

- Create new routes
- Edit existing routes
- Activate/deactivate routes
- Manage route schedules
- Set fares and amenities

## 6. Admin Features

### 6.1 Admin Dashboard (`app/(dashboard)/admin/page.tsx`)

- System overview
- User statistics
- Booking analytics
- Revenue reports

### 6.2 Staff Management (`app/(dashboard)/admin/staff/page.tsx`)

- Create staff accounts (invite via Clerk)
- Assign roles
- View staff list
- Deactivate staff accounts

### 6.3 System Management (`app/(dashboard)/admin/system/page.tsx`)

- View audit logs
- System settings
- Route management (full access)
- Booking management (full access)

## 7. Payment Integration

### 7.1 Payment Gateway Setup

- Integrate payment provider (M-Pesa API, Stripe, or similar)
- Create `convex/payments.ts` functions:
- `initiatePayment` - Start payment process
- `verifyPayment` - Verify payment status
- `processRefund` - Handle refunds

### 7.2 Payment Flow

- User selects payment method
- Redirect to payment gateway or in-app payment
- Webhook handler for payment callbacks
- Update booking status on successful payment
- Generate booking code after payment confirmation

## 8. UI/UX Components

### 8.1 Reusable Components (`components/ui/`)

- Button, Card, Input, Select, Modal, Toast
- Form components with validation
- Loading states and skeletons
- Error boundaries

### 8.2 Booking Components (`components/booking/`)

- `RouteCard` - Display route information
- `ScheduleSelector` - Schedule selection
- `SeatSelector` - Seat selection interface
- `BookingForm` - Passenger details form
- `PaymentForm` - Payment method selection
- `BookingConfirmation` - Confirmation display

### 8.3 Dashboard Components (`components/dashboard/`)

- `StatsCard` - Statistics display
- `BookingsTable` - Bookings list/table
- `RouteForm` - Route creation/editing
- `ScheduleForm` - Schedule management

## 9. Internationalization (i18n)

### 9.1 Language Support

- English (default)
- Swahili
- Use Next.js i18n or `next-intl` library
- Language switcher component
- Localized date formats and currency (KES)

## 10. Security & Performance

### 10.1 Security Implementation

- HTTPS enforcement (production)
- Input validation with Zod
- SQL injection prevention (Convex handles this)
- XSS protection (React auto-escapes)
- Rate limiting on booking endpoints
- Audit logging for sensitive actions

### 10.2 Performance Optimization

- Server-side rendering for public pages
- Client-side data fetching with Convex React hooks
- Image optimization with Next.js Image
- Code splitting
- Caching strategies
- Real-time updates with Convex subscriptions

## 11. Real-time Features

### 11.1 Seat Availability

- Use Convex subscriptions for real-time seat updates
- Prevent overbooking with atomic operations
- Show live availability to users

### 11.2 Booking Notifications

- Real-time booking confirmations
- Status updates

## 12. Testing & Validation

### 12.1 Form Validation

- Booking form validation
- Route creation validation
- User input sanitization

### 12.2 Business Rules

- Prevent double booking
- Validate seat availability before confirmation
- Generate unique booking codes
- Enforce booking deadlines (e.g., no same-day booking after cutoff)

## 13. Configuration Files

### 13.1 Environment Variables

- `.env.local`:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CONVEX_URL`
- `CONVEX_DEPLOY_KEY`
- Payment gateway keys
- Email/SMS service keys (if implemented)

### 13.2 Convex Configuration

- `convex.json` - Convex project configuration
- Deploy Convex functions

## 14. Documentation

### 14.1 Code Documentation

- JSDoc comments for functions
- README with setup instructions
- API documentation (Convex functions)

### 14.2 User Documentation

- User guide (can be added later)
- FAQ section
- Help/Support page

## Implementation Priority

1. **Phase 1: Foundation**

- Setup Convex and Clerk
- Database schema
- Basic authentication
- Homepage and route viewing

2. **Phase 2: Core Booking**

- Booking flow
- Seat selection
- Booking code generation
- User dashboard

3. **Phase 3: Staff Features**

- Staff dashboard
- Booking management
- Route management

4. **Phase 4: Admin Features**

- Admin dashboard
- Staff management