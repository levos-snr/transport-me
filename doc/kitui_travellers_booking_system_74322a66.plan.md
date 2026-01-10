---
name: Kitui Travellers Booking System
overview: ""
todos: []
---

# Kitui Travellers Online Booking Management System - Implementation Plan

## 1. Project Setup & Configuration

### 1.1 Dependencies Installation
- Install Convex: `convex` package and CLI
- Install Clerk: `@clerk/nextjs` for authentication
- Install UI libraries: `shadcn/ui` components, `lucide-react` for icons
- Install form handling: `react-hook-form`, `zod` for validation
- Install date handling: `date-fns`
- Install payment SDKs: Stripe SDK, Safaricom Daraja API client
- Install i18n: `next-intl` for multilingual support (English/Swahili)
- Install utilities: `clsx`, `tailwind-merge`

### 1.2 Configuration Files
- **`convex/`**: Convex configuration and schema
- **`.env.local`**: Environment variables (Clerk keys, Convex deployment URL, Stripe keys, Daraja API credentials)
- **`next.config.ts`**: Update with i18n configuration
- **`middleware.ts`**: Clerk authentication middleware with role-based routing

## 2. Database Schema (Convex)

### 2.1 Core Tables (`convex/schema.ts`)
Based on SRS requirements, create the following Convex tables:

**Routes Table** (`routes`)
- `_id`: Id
- `origin`: string (departure location)
- `destination`: string (arrival location)
- `distance`: number (km)
- `duration`: number (minutes)
- `fare`: number (KES)
- `stops`: string[] (intermediate stops)
- `amenities`: string[] (e.g., WiFi, AC, charging ports)
- `isActive`: boolean
- `createdAt`: number
- `updatedAt`: number

**Vehicles/Matatus Table** (`vehicles`)
- `_id`: Id
- `routeId`: Id<"routes">
- `vehicleNumber`: string (license plate)
- `capacity`: number (total seats)
- `vehicleType`: string
- `isActive`: boolean

**Schedules Table** (`schedules`)
- `_id`: Id
- `routeId`: Id<"routes">
- `vehicleId`: Id<"vehicles">
- `departureTime`: string (HH:mm format)
- `arrivalTime`: string (HH:mm format)
- `dayOfWeek`: number[] (0-6, Sunday-Saturday)
- `isActive`: boolean

**Seats Table** (`seats`)
- `_id`: Id
- `scheduleId`: Id<"schedules">
- `vehicleId`: Id<"vehicles">
- `seatNumber`: string (e.g., "1A", "2B")
- `isAvailable`: boolean
- `isWindow`: boolean
- `isAisle`: boolean

**Bookings Table** (`bookings`)
- `_id`: Id
- `userId`: string (Clerk user ID)
- `routeId`: Id<"routes">
- `scheduleId`: Id<"schedules">
- `vehicleId`: Id<"vehicles">
- `seatIds`: Id<"seats">[]
- `bookingCode`: string (unique, generated)
- `passengerName`: string
- `passengerPhone`: string
- `passengerEmail`: string
- `travelDate`: string (ISO date)
- `totalFare`: number
- `status`: "pending" | "confirmed" | "cancelled" | "completed"
- `paymentStatus`: "pending" | "paid" | "failed" | "refunded"
- `paymentMethod`: "mpesa" | "card" | "cash"
- `paymentReference`: string (M-Pesa transaction ID or Stripe payment intent)
- `createdAt`: number
- `updatedAt`: number

**Users Table** (`users`) - Extended user data
- `_id`: Id
- `clerkUserId`: string (Clerk user ID)
- `role`: "passenger" | "staff" | "admin"
- `phone`: string
- `email`: string
- `fullName`: string
- `createdAt`: number

**Audit Logs Table** (`auditLogs`)
- `_id`: Id
- `userId`: string
- `action`: string (e.g., "booking_created", "route_updated")
- `entityType`: string
- `entityId`: string
- `details`: object
- `timestamp`: number
- `ipAddress`: string

**System Settings Table** (`settings`)
- `_id`: Id
- `key`: string
- `value`: any
- `updatedAt`: number

## 3. Authentication & Authorization (Clerk)

### 3.1 Clerk Setup
- **`app/(auth)/sign-in/[[...sign-in]]/page.tsx`**: Custom sign-in page
- **`app/(auth)/sign-up/[[...sign-up]]/page.tsx`**: Custom sign-up page
- **`app/layout.tsx`**: Wrap with `<ClerkProvider>`
- **`middleware.ts`**: Protect routes based on roles

### 3.2 Role Management
- Configure Clerk organization roles: `passenger`, `staff`, `admin`
- Create role-based access control utilities: `lib/auth.ts`
- Functions: `getUserRole()`, `requireRole()`, `hasPermission()`

### 3.3 User Profile Sync
- **`convex/users.ts`**: Mutation to sync Clerk user to Convex on first login
- Create user record with role from Clerk metadata

## 4. Application Structure

### 4.1 Route Organization (Next.js App Router)
```
app/
├── (auth)/              # Auth routes (sign-in, sign-up)
├── (public)/            # Public routes (home, routes, about)
│   ├── page.tsx         # Homepage
│   ├── routes/          # View available routes
│   └── about/
├── (protected)/         # Protected routes
│   ├── bookings/        # User bookings
│   │   ├── page.tsx     # List bookings
│   │   └── [id]/        # Booking details
│   └── profile/         # User profile
├── (staff)/             # Staff-only routes
│   ├── dashboard/       # Staff dashboard
│   ├── bookings/        # Manage bookings
│   └── routes/          # Manage routes
├── (admin)/             # Admin-only routes
│   ├── dashboard/       # Admin dashboard
│   ├── users/           # User management
│   ├── routes/          # Route management
│   ├── vehicles/        # Vehicle management
│   ├── schedules/       # Schedule management
│   └── reports/         # Analytics & reports
└── api/                 # API routes
    ├── webhooks/
    │   ├── clerk/       # Clerk webhooks
    │   ├── stripe/      # Stripe webhooks
    │   └── mpesa/       # M-Pesa webhooks
    └── payments/        # Payment processing
```

## 5. Core Features Implementation

### 5.1 Public Features (Passengers)

#### 5.1.1 Homepage (`app/(public)/page.tsx`)
- Hero section with company branding
- Quick search: Origin → Destination → Date
- Featured routes carousel
- How it works section
- Call-to-action buttons

#### 5.1.2 Route Viewing (`app/(public)/routes/page.tsx`)
- **Convex Query**: `convex/routes.ts` - `getAllRoutes()`
- Display routes in grid/list view
- Filter by: origin, destination, amenities, fare range
- Sort by: fare, duration, popularity
- Route details modal/page showing:
  - Distance, duration, stops
  - Available schedules
  - Amenities
  - Fare information

#### 5.1.3 Booking Flow
**Step 1: Route Selection** (`app/(public)/book/page.tsx`)
- Select origin, destination, travel date
- **Convex Query**: `convex/routes.ts` - `getRoutesByOriginDestination()`
- Display available routes with schedules

**Step 2: Schedule & Seat Selection** (`app/(public)/book/[routeId]/page.tsx`)
- **Convex Query**: `convex/schedules.ts` - `getSchedulesByRoute()`
- **Convex Query**: `convex/seats.ts` - `getAvailableSeats()`
- Interactive seat map (visual representation)
- Real-time seat availability (Convex real-time subscriptions)
- Select seats (multiple for group booking)
- Display total fare

**Step 3: Passenger Details** (`app/(public)/book/[routeId]/details/page.tsx`)
- Form: Name, Phone, Email
- Validation with Zod schema
- Pre-fill from Clerk if authenticated

**Step 4: Payment** (`app/(public)/book/[routeId]/payment/page.tsx`)
- Payment method selection: M-Pesa, Card
- **M-Pesa Integration**:
  - **Convex Action**: `convex/payments.ts` - `initiateMpesaPayment()`
  - Use Safaricom Daraja API (STK Push)
  - Poll for payment confirmation
- **Stripe Integration**:
  - **Convex Action**: `convex/payments.ts` - `createStripePaymentIntent()`
  - Stripe Elements for card input
  - Handle payment confirmation
- **Convex Mutation**: `convex/bookings.ts` - `createBooking()`
  - Generate unique booking code (format: `KT-YYYYMMDD-XXXXXX`)
  - Create booking record with status "pending"
  - Reserve seats (update seat availability)

**Step 5: Confirmation** (`app/(public)/book/confirmation/[bookingId]/page.tsx`)
- Display booking code prominently
- Booking details summary
- QR code for booking code (optional)
- Email/SMS notification (via Convex action)
- Download ticket option

### 5.2 Protected User Features

#### 5.2.1 My Bookings (`app/(protected)/bookings/page.tsx`)
- **Convex Query**: `convex/bookings.ts` - `getUserBookings(userId)`
- List all user bookings with status
- Filter by: status, date range
- View booking details
- Cancel booking (if allowed by policy)

#### 5.2.2 Booking Details (`app/(protected)/bookings/[id]/page.tsx`)
- Full booking information
- Booking code display
- Payment status
- Cancel/Modify options (if applicable)

### 5.3 Staff Features

#### 5.3.1 Staff Dashboard (`app/(staff)/dashboard/page.tsx`)
- Overview statistics:
  - Today's bookings count
  - Pending bookings
  - Revenue summary
- Recent bookings list
- Quick actions

#### 5.3.2 Manage Bookings (`app/(staff)/bookings/page.tsx`)
- **Convex Query**: `convex/bookings.ts` - `getAllBookings()`
- View all bookings with filters
- Search by booking code, passenger name, phone
- Update booking status
- **Convex Mutation**: `convex/bookings.ts` - `updateBookingStatus()`
- View booking details
- Mark as completed after journey

#### 5.3.3 Manage Routes (`app/(staff)/routes/page.tsx`)
- **Convex Query**: `convex/routes.ts` - `getAllRoutes()`
- Add new route: **Convex Mutation**: `convex/routes.ts` - `createRoute()`
- Edit route: **Convex Mutation**: `convex/routes.ts` - `updateRoute()`
- Delete/deactivate route
- Form fields: origin, destination, distance, duration, fare, stops, amenities

### 5.4 Admin Features

#### 5.4.1 Admin Dashboard (`app/(admin)/dashboard/page.tsx`)
- Comprehensive analytics:
  - Total bookings, revenue, active routes
  - Booking trends (charts)
  - Popular routes
  - Revenue by payment method
- **Convex Queries**: Aggregate data from bookings, routes

#### 5.4.2 User Management (`app/(admin)/users/page.tsx`)
- View all users (passengers, staff, admins)
- Create staff accounts (invite via Clerk)
- Update user roles
- Deactivate users

#### 5.4.3 Vehicle Management (`app/(admin)/vehicles/page.tsx`)
- **Convex Queries/Mutations**: `convex/vehicles.ts`
- Add/edit/delete vehicles
- Assign vehicles to routes
- Vehicle capacity management

#### 5.4.4 Schedule Management (`app/(admin)/schedules/page.tsx`)
- **Convex Queries/Mutations**: `convex/schedules.ts`
- Create/edit schedules
- Assign vehicles to schedules
- Set departure/arrival times
- Manage weekly schedules

#### 5.4.5 Reports (`app/(admin)/reports/page.tsx`)
- Booking reports (date range, route, status)
- Revenue reports
- Route performance
- Export to CSV/PDF

## 6. Convex Functions

### 6.1 Queries (Read Operations)
- **`convex/routes.ts`**: `getAllRoutes()`, `getRouteById()`, `getRoutesByOriginDestination()`
- **`convex/schedules.ts`**: `getSchedulesByRoute()`, `getScheduleById()`
- **`convex/seats.ts`**: `getAvailableSeats()`, `getSeatsBySchedule()`
- **`convex/bookings.ts`**: `getUserBookings()`, `getAllBookings()`, `getBookingById()`, `getBookingByCode()`
- **`convex/vehicles.ts`**: `getAllVehicles()`, `getVehiclesByRoute()`
- **`convex/users.ts`**: `getUserByClerkId()`, `getAllUsers()`

### 6.2 Mutations (Write Operations)
- **`convex/bookings.ts`**: `createBooking()`, `updateBookingStatus()`, `cancelBooking()`
- **`convex/routes.ts`**: `createRoute()`, `updateRoute()`, `deleteRoute()`
- **`convex/seats.ts`**: `reserveSeats()`, `releaseSeats()`, `updateSeatAvailability()`
- **`convex/vehicles.ts`**: `createVehicle()`, `updateVehicle()`, `deleteVehicle()`
- **`convex/schedules.ts`**: `createSchedule()`, `updateSchedule()`, `deleteSchedule()`
- **`convex/users.ts`**: `createUser()`, `updateUser()`, `updateUserRole()`
- **`convex/auditLogs.ts`**: `createAuditLog()`

### 6.3 Actions (External API Calls)
- **`convex/payments.ts`**:
  - `initiateMpesaPayment()`: Call Safaricom Daraja API
  - `checkMpesaPaymentStatus()`: Poll payment status
  - `createStripePaymentIntent()`: Create Stripe payment
  - `confirmStripePayment()`: Verify Stripe payment
- **`convex/notifications.ts`**:
  - `sendEmail()`: Send booking confirmation emails
  - `sendSMS()`: Send SMS notifications (via SMS gateway)

## 7. Payment Integration

### 7.1 M-Pesa Integration (Safaricom Daraja API)
- **Environment Variables**: Consumer key, consumer secret, passkey, shortcode
- **Convex Action**: `convex/payments.ts`
  - Implement STK Push (Lipa na M-Pesa Online)
  - Handle callback/confirmation
  - Update booking payment status
- **Webhook Handler**: `app/api/webhooks/mpesa/route.ts`
  - Process M-Pesa callbacks
  - Update booking records

### 7.2 Stripe Integration
- **Environment Variables**: Stripe secret key, publishable key
- **Convex Action**: `convex/payments.ts`
  - Create payment intent
  - Handle payment confirmation
- **Webhook Handler**: `app/api/webhooks/stripe/route.ts`
  - Process Stripe events (payment_intent.succeeded, etc.)
  - Update booking payment status

## 8. UI Components (shadcn/ui)

### 8.1 Core Components
- **Layout**: Header, Footer, Sidebar (for admin/staff)
- **Navigation**: Main nav, breadcrumbs
- **Forms**: Booking form, route form, user form
- **Tables**: Bookings table, routes table, users table
- **Cards**: Route card, booking card, stats card
- **Modals**: Booking details, confirmation dialogs
- **Seat Map**: Interactive seat selection component
- **Charts**: Revenue charts, booking trends (recharts)

### 8.2 Design System
- Color scheme: Brand colors for Kitui Travellers
- Typography: Clear, readable fonts
- Responsive design: Mobile-first approach
- Dark mode support (optional)
- Accessibility: WCAG compliance

## 9. Internationalization (i18n)

### 9.1 Setup (`next-intl`)
- **`messages/en.json`**: English translations
- **`messages/sw.json`**: Swahili translations
- Language switcher component
- Route-based locale: `/en/...`, `/sw/...`
- Format dates, currency (KES) based on locale

### 9.2 Key Translations
- Navigation items
- Form labels and errors
- Booking status messages
- Payment methods
- Error messages
- Success messages

## 10. Security & Performance

### 10.1 Security Measures
- HTTPS enforcement (Vercel automatic)
- Input validation (Zod schemas)
- SQL injection prevention (Convex handles this)
- XSS prevention (React automatic escaping)
- CSRF protection (Next.js built-in)
- Rate limiting (Vercel Edge Config or middl