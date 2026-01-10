---
name: Kitui Travellers Booking System
overview: ""
todos: []
---

# Kitui Travellers Online Booking Management System - Implementation Plan

## 1. Project Architecture Overview

The system will be built as a Next.js 16 application with:
- **Frontend**: React 19 with Next.js App Router
- **Backend**: Convex for real-time database and serverless functions
- **Authentication**: Clerk for role-based access control
- **Payment**: Safaricom Daraja API (M-Pesa) + Stripe (cards)
- **Deployment**: Vercel

### System Architecture Diagram

```mermaid
graph TB
    subgraph Client["Client Layer"]
        Web[Web Browser]
        Mobile[Mobile Browser]
    end
    
    subgraph NextJS["Next.js Application"]
        Pages[Pages/App Router]
        Components[React Components]
        Middleware[Auth Middleware]
    end
    
    subgraph Auth["Clerk Authentication"]
        UserAuth[User Auth]
        RoleMgmt[Role Management]
    end
    
    subgraph Backend["Convex Backend"]
        Queries[Convex Queries]
        Mutations[Convex Mutations]
        Actions[Convex Actions]
        Realtime[Real-time Updates]
    end
    
    subgraph Database["Convex Database"]
        RoutesDB[Routes Table]
        BookingsDB[Bookings Table]
        UsersDB[Users Table]
        AuditDB[Audit Logs]
    end
    
    subgraph External["External Services"]
        Daraja[M-Pesa Daraja API]
        Stripe[Stripe API]
        Email[Email Service]
        SMS[SMS Service]
    end
    
    Web --> Pages
    Mobile --> Pages
    Pages --> Components
    Components --> UserAuth
    UserAuth --> RoleMgmt
    Components --> Queries
    Components --> Mutations
    Mutations --> Actions
    Actions --> Daraja
    Actions --> Stripe
    Queries --> Realtime
    Mutations --> RoutesDB
    Mutations --> BookingsDB
    Mutations --> UsersDB
    Mutations --> AuditDB
    Actions --> Email
    Actions --> SMS
```

## 2. Database Schema (Convex)

### Core Tables

**routes** - Matatu routes and schedules
- `_id`: Id
- `origin`: string (e.g., "Nairobi")
- `destination`: string (e.g., "Kitui")
- `departureTime`: string (time format)
- `arrivalTime`: string
- `fare`: number (KES)
- `totalSeats`: number
- `availableSeats`: number
- `vehicleNumber`: string
- `routeStatus`: "active" | "inactive" | "cancelled"
- `createdAt`: number
- `updatedAt`: number
- `createdBy`: Id<"users">

**bookings** - Passenger bookings
- `_id`: Id
- `bookingCode`: string (unique, generated)
- `userId`: Id<"users"> (Clerk user ID)
- `routeId`: Id<"routes">
- `passengerName`: string
- `passengerPhone`: string
- `passengerEmail`: string (optional)
- `seatNumber`: number
- `travelDate`: string (ISO date)
- `bookingStatus`: "pending" | "confirmed" | "cancelled" | "completed"
- `paymentStatus`: "pending" | "paid" | "failed" | "refunded"
- `paymentMethod`: "mpesa" | "card" | "cash"
- `paymentReference`: string (optional)
- `amountPaid`: number
- `createdAt`: number
- `updatedAt`: number

**users** - Extended user profiles (linked to Clerk)
- `_id`: Id
- `clerkId`: string (Clerk user ID)
- `email`: string
- `fullName`: string
- `phoneNumber`: string
- `role`: "passenger" | "staff" | "admin"
- `isActive`: boolean
- `createdAt`: number
- `upda