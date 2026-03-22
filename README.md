# TransportMe 🚌

Kenya's most reliable online transport booking platform — built with **Next.js 16**, **Convex**, and **Better Auth**.

## Tech Stack

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | Next.js 16 (App Router) · React 19 · TypeScript |
| Database | Convex (real-time)                              |
| Auth     | Better Auth component for Convex                |
| Styling  | Tailwind CSS v4 · JetBrains Mono + Syne fonts   |
| Forms    | React Hook Form · Zod                           |
| Icons    | Lucide React                                    |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Install missing dependencies (not yet in package.json)
npm install zod react-hook-form @hookform/resolvers

# 3. Copy and fill in environment variables
cp .env.local.example .env.local

# 4. Start Convex dev server (separate terminal)
npx convex dev

# 5. Start Next.js dev server
npm run dev
```

---

## Project Structure

```
app/
├── (auth)/               # Auth pages – no sidebar
│   ├── login/            # Login form
│   ├── signup/           # Signup form with password strength
│   └── onboarding/       # Account type selection + profile setup
├── (dashboard)/          # Protected dashboard pages
│   ├── layout.tsx        # Shared sidebar layout (role-aware nav)
│   ├── user/             # Traveller pages
│   │   ├── page.tsx      # User dashboard
│   │   ├── bookings/     # Booking history
│   │   └── profile/      # User profile
│   ├── driver/           # Driver pages
│   │   └── page.tsx      # Driver dashboard
│   └── admin/            # Admin pages
│       ├── page.tsx      # Admin overview
│       ├── users/        # User management
│       ├── routes/       # Route management
│       ├── bookings/     # All bookings
│       ├── drivers/      # Driver verification
│       └── settings/     # System settings
├── routes/               # Public route browsing
└── page.tsx              # Landing page

convex/
├── auth.ts               # Better Auth setup + admin plugin + rate limiting
├── auth.config.ts        # Convex auth config
├── schema.ts             # Full database schema
├── users.ts              # User profile CRUD
├── bookings.ts           # Booking CRUD
└── routes.ts             # Route CRUD

lib/
├── auth-client.ts        # Better Auth client (with admin plugin)
├── auth-server.ts        # Server-side auth utilities
├── validations.ts        # All Zod schemas
└── utils.ts              # cn() utility

middleware.ts             # Route protection (public vs protected)
```

---

## Role System

| Role         | Account Type | What They Can Do                                                |
| ------------ | ------------ | --------------------------------------------------------------- |
| 🙍 Traveller | `user`       | Browse routes, book tickets, manage own bookings, reviews       |
| 🚌 Driver    | `driver`     | View assigned schedules, manage passengers, earnings            |
| 🛡️ Admin     | `admin`      | Full system access – users, routes, vehicles, reports, settings |

Role is stored in **two places**:

1. `userProfiles.accountType` in Convex (primary source of truth for app logic)
2. Better Auth `user.role` (synced when admin is set; used in JWT payload)

---

## Route Protection

| Pattern                                        | Access                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `/` `/routes` `/about`                         | Public                                                                        |
| `/auth/login` `/auth/signup`                   | Public (redirects if logged in)                                               |
| `/user/*` `/driver/*` `/admin/*` `/onboarding` | Authenticated only                                                            |
| Role-specific pages                            | Checked server-side in page components via `useQuery(api.users.getMyProfile)` |

---

## TODOs

- [ ] **Payment Integration** – Integrate M-Pesa Daraja API (`/booking/[id]/pay`)
- [ ] **Stripe Card Payments** – For international cards
- [ ] **PDF Ticket Generation** – `react-pdf` or `pdfmake`
- [ ] **QR Code Generation** – `qrcode.react` for booking verification
- [ ] **Email Notifications** – Integrate Resend component for Convex
- [ ] **SMS Notifications** – Africa's Talking or Twilio for Kenyan numbers
- [ ] **Real-time Seat Map** – Interactive seat selection UI
- [ ] **5-step Booking Flow** – Schedule → Seats → Passengers → Payment → Confirmation
- [ ] **Driver Earnings** – Real Convex queries for driver earnings
- [ ] **Admin Reports** – Revenue charts with real data (recharts)
- [ ] **Promo Code Management** – Admin CRUD for promo codes
- [ ] **Trip Reviews** – Star rating + comment form after completed trips
- [ ] **Push Notifications** – Web push for trip reminders
- [ ] **Swahili i18n** – Add `next-intl` with en/sw locales
- [ ] **Audit Log Viewer** – Admin page to browse `auditLogs` table
- [ ] **Backup & Recovery** – Convex data export tooling
- [ ] **Vehicle Maintenance Tracker** – Maintenance schedule reminders for admins

---

## Authentication Flow

```
Sign Up → Onboarding (choose role) → Dashboard (redirects by role)
                                    ├─ /user/dashboard   (traveller)
                                    ├─ /driver/dashboard (driver – pending verification)
                                    └─ /admin/dashboard  (admin)
```

### How to make the first admin

Since there's no admin initially, create your first admin user by:

1. Sign up normally
2. In the Convex dashboard, find the `userProfiles` table
3. Set `accountType: "admin"` for your user
4. Also call `auth.api.setUserRole` or update the Better Auth user table `role: "admin"`

---

## Key Features Implemented

- ✅ Beautiful landing page with animated hero
- ✅ Login / Signup with Zod validation + password strength meter
- ✅ Onboarding flow (traveller vs driver with full driver form)
- ✅ Role-based dashboard with dynamic sidebar navigation
- ✅ Admin dashboard with revenue chart, recent bookings, pending driver approvals
- ✅ Driver dashboard with trip status, passenger manifest, earnings preview
- ✅ User dashboard with booking cards and quick actions
- ✅ Admin user management with ban/unban/delete
- ✅ Admin routes management with activate/deactivate
- ✅ Admin driver verification with approve/reject
- ✅ Admin bookings table with filters and status
- ✅ Admin system settings with tabs
- ✅ User bookings page with QR/PDF/cancel actions (UI only)
- ✅ Public routes browsing with multi-filter search
- ✅ Dark/Light mode with persistence
- ✅ Rate limiting on auth endpoints (10 req/60s)
- ✅ Full Convex schema (routes, schedules, bookings, promos, reviews, notifications, audit logs)
- ✅ Booking code generation (TM-XXXXX format)
- ✅ Promo code validation in booking flow
- ✅ Audit logging for all admin actions
- ✅ Fully responsive for mobile/tablet/desktop
