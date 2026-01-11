---
name: Kitui Travellers Booking System
overview: ""
todos: []
---

# Kitu

i Travellers Online Booking Management System - Implementation Plan

## 1. Project Architecture Overview

The system will be built as a Next.js 16 application with:

- **Frontend**: React 19 with Next.js App Router
- **Backend**: Convex for real-time database and serverless functions
- **Authentication**: Clerk for role-based access control (Passenger, Staff, Admin)
- **Payments**: Safaricom Daraja API (M-Pesa) + Stripe (cards)
- **Deployment**: Vercel

### System Architecture Flow

```mermaid
graph TB
    User[User Browser] --> NextJS[Next.js App]
    NextJS --> Clerk[Clerk Auth]
    NextJS --> Convex[Convex Backend]
    Convex --> ConvexDB[(Convex Database)]
    NextJS --> PaymentGateway[Payment APIs]
    PaymentGateway --> Daraja[Safaricom Daraja]
    PaymentGateway --> Stripe[Stripe]


```