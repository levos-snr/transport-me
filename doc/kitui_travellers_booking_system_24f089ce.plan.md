---
name: Kitui Travellers Booking System
overview: ""
todos: []
---

# Kitui Travellers Online Booking Management System - Implementation Plan

## 1. Project Architecture

### Tech Stack

- **Frontend**: Next.js 16.1.1 (App Router), React 19.2.3, TypeScript
- **Database**: Convex (real-time database)
- **Authentication**: Clerk (role-based access control)
- **Styling**: Tailwind CSS 4
- **Payment**: Safaricom Daraja API (M-Pesa) + Stripe (card payments)
- **Deployment**: Vercel

### Project Structure

```javascript
/app
  /(auth)              # Auth pages (sign-in, sign-up)
  /(public)            # Public pages (home, routes, booking)
  /dashboard           # Protected dashboard routes
    /admin             # Admin-only pages
    /staff             # Staff-only pages
    /passenger         # Passenger pages
  /api                 # API routes (webhooks, callbacks)
/convex
  /schema              # Database schema definitions
  /routes             # Route management functions
  /bookings           # Booking management functions
  /users              # User management functions
  /payments           # Payment processing functions
/components
  /ui                 # Reusable UI components
  /booking            # Booking-specific components
  /admin              # Admin dashboard components
  /staff              # Staff dashboard components
/lib
  /convex             # Convex client setup
  /clerk              # Clerk configuration
  /utils              # Utility functions
  /constants          # Constants and enums
```



## 2. Database Schema (Convex)

### Core Tables

#### `routes` table

- `_id`: Id (auto-generated)
- `routeName`: string (e.g., "Nairobi-Kitui")
- `origin`: string
- `destination`: string
- `distance`: number (km)
- `duration`: number (minutes)
- `departureTime`: string (HH:mm format)
- `arrivalTime`: string (HH:mm format)
- `fare`: number (KES)
- `totalSeats`: number
- `availableSeats`: number
- `isActive`: boolean
- `createdAt`: number (timestamp)
- `updatedAt`: number (timestamp)
- `createdBy`: Id<"users">

#### `bookings` table

- `_id`: Id (auto-generated)
- `bookingCode`: string (unique, generated)
- `userId`: Id<"users">
- `routeId`: Id<"routes">
- `travelDate`: string (ISO date)
- `seatNumber`: number
- `passengerName`: string
- `passengerPhone`: string
- `passengerEmail`: string (optional)
- `fare`: number
- `status`: "pending" | "confirmed" | "cancelled" | "completed"
- `paymentStatus`: "pending" | "paid" | "failed" | "refunded"
- `paymentMethod`: "mpesa" | "card" | "cash" | null
- `paymentReference`: string (optional)
- `createdAt`: number (timestamp)
- `updatedAt`: number (timestamp)

#### `users` table (extends Clerk user)

- `_id`: Id (auto-generated)
- `clerkId`: string (Clerk user ID)
- `email`: string
- `fullName`: string
- `phone`: string
- `role`: "passenger" | "staff" | "admin"
- `isActive`: boolean
- `createdAt`: number (timestamp)
- `updatedAt`: number (timestamp)

#### `auditLogs` table

- `_id`: Id (auto-generated)
- `userId`: Id<"users">
- `action`: string (e.g., "BOOKING_CREATED", "ROUTE_UPDATED")
- `entityType`: string (e.g., "booking", "route")
- `entityId`: Id
- `details`: object (JSON)
- `ipAddress`: string (optional)
- `createdAt`: number (timestamp)

#### `payments` table

- `_id`: Id (auto-generated)
- `bookingId`: Id<"bookings">
- `amount`: number
- `currency`: string (default: "KES")
- `paymentMethod`: "mpesa" | "card"
- `status`: "pending" | "completed" | "failed" | "refunded"
- `transactionReference`: string
- `mpesaReceiptNumber`: string (optional)
- `stripePaymentIntentId`: string (optional)
- `createdAt`: number (timestamp)
- `updatedAt`: number (timestamp)

## 3. Authentication & Authorization (Clerk)

### User Roles

1. **Passenger** (default)

- View routes
- Book tickets
- View own bookings
- Cancel own bookings

2. **Staff**

- All passenger permissions
- View all bookings
- Manage bookings (update status)
- Add/update routes
- View reports

3. **Admin**

- All staff permissions
- Create staff accounts
- Manage all users
- System configuration
- Full audit log access

### Clerk Setup

- Configure Clerk middleware for route protection
- Set up role-based access control (RBAC)
- Custom claims for user roles
- Webhook handlers for user sync

## 4. Core Features Implementation

### 4.1 Public Features (No Auth Required)

#### Homepage (`/`)

- Hero section with company branding
- Quick route search
- Featured routes
- How it works section
- Contact information

#### Route Viewing (`/routes`)

- List all active routes
- Filter by origin/destination
- Search functionality
- Route details (distance, duration, fare, schedule)
- Real-time seat availability

#### Route Details (`/routes/[routeId]`)

- Full route information
- Schedule and timing
- Seat map visualization
- Booking CTA

### 4.2 Booking System (Auth Required)

#### Booking Flow (`/book`)

1. Select route and date
2. Choose seat (if available)
3. Enter passenger details
4. Review booking summary
5. Generate unique booking code
6. Payment processing
7. Confirmation page

#### Booking Code Generation

- Format: `KT-{YYYYMMDD}-{6-digit-random}`
- Example: `KT-20250115-123456`
- Unique validation in Convex
- Stored with booking record

#### Booking Management (`/dashboard/passenger/bookings`)

- View all user bookings
- Filter by status
- View booking details
- Download booking confirmation
- Cancel booking (if allowed)

### 4.3 Payment Integration

#### M-Pesa (Safaricom Daraja API)

- STK Push implementation
- Payment callback handling
- Transaction verification
- Receipt number storage

#### Stripe Integration

- Payment Intent creation
- Card payment processing
- Webhook handling for payment status
- Refund capability

#### Payment Flow

1. User selects payment method
2. System creates payment record
3. Redirect to payment gateway
4. Process payment
5. Update booking status
6. Send confirmation notification

### 4.4 Admin Dashboard (`/dashboard/admin`)

#### Dashboard Overview

- Total bookings (today, week, month)
- Revenue statistics
- Route performance
- Recent bookings
- System alerts

#### Route Management

- Add new routes (`/dashboard/admin/routes/new`)
- Edit routes (`/dashboard/admin/routes/[routeId]/edit`)
- Delete/deactivate routes
- Bulk route import (CSV)

#### Booking Management

- View all bookings
- Filter and search
- Update booking status
- Manual booking creation
- Booking cancellation
- Refund processing

#### User Management

- View all users
- Create staff accounts
- Update user roles
- Activate/deactivate users
- User activity logs

#### Reports

- Booking reports (daily, weekly, monthly)
- Revenue reports
- Route performance analysis
- User activity reports
- Export to PDF/Excel

### 4.5 Staff Dashboard (`/dashboard/staff`)

#### Dashboard Overview

- Today's bookings
- Pending bookings
- Route availability
- Quick actions

#### Booking Management

- View all bookings
- Update booking status
- Process cancellations
- Search bookings

#### Route Management

- View routes
- Add new routes
- Update route information
- Update seat availability

## 5. Real-Time Features (Convex)

### Real-Time Seat Availability

- Use Convex subscriptions for live seat count
- Update UI when bookings are made
- Prevent overbooking with optimistic locking

### Live Booking Updates

- Real-time booking status updates
- Notification system for booking changes
- Live dashboard statistics

## 6. Security Implementation

### Data Protection

- HTTPS/TLS for all communications
- Encrypted sensitive data in Convex
- Secure payment data handling
- PCI DSS compliance considerations

### Authentication Security

- Clerk-managed authentication
- Session management
- CSRF protection
- Rate limiting on API routes

### Authorization

- Role-based access control (RBAC)
- Route-level protection
- Component-level permission checks
- API endpoint authorization

### Audit Trail

- Log all critical actions
- Track user activities
- IP address logging
- Timestamp all changes

## 7. UI/UX Design

### Design Principles

- Responsive design (mobile-first)
- User-centered design
- Intuitive navigation
- Clear error messages
- Loading states