# Kitui Travellers — Production TODO List
# Generated from SRS, SDS, and Proposal docs
# Ordered: Critical → High → Medium → Low

## PLACEMENT MAP (files delivered this session)
```
convex/schema.ts                    ← REPLACE (adds driverEarnings, systemSettings tables)
convex/vehicles.ts                  ← REPLACE (full CRUD)
convex/reviews.ts                   ← REPLACE (full CRUD + admin respond)
convex/driverEarnings.ts            ← NEW
convex/payments.ts                  ← REPLACE (auto-creates earnings, resultCode fix)
convex/admin_additions.ts           ← PASTE into convex/admin.ts (bottom)
convex/bookings_addition.ts         ← PASTE into convex/bookings.ts (bottom)

app/(dashboard)/admin/vehicles/page.tsx   ← REPLACE
app/(dashboard)/admin/reviews/page.tsx    ← REPLACE
app/(dashboard)/admin/reports/page.tsx    ← REPLACE
app/(dashboard)/admin/promos/page.tsx     ← REPLACE

app/(dashboard)/driver/earnings/page.tsx  ← REPLACE
app/(dashboard)/driver/vehicle/page.tsx   ← REPLACE
app/(dashboard)/driver/passengers/page.tsx ← REPLACE
```

---

## CRITICAL (must do before going live)

### 1. Run `npx convex deploy` after schema change
New tables: `driverEarnings`, `systemSettings`
New indexes on `walletTransactions.by_bookingId`
```bash
npx convex deploy
```

### 2. Add `updatePromoCode` to convex/admin.ts
Paste entire `convex/admin_additions.ts` into bottom of `convex/admin.ts`.
Remove old stubs for `createPromoCode`, `togglePromoCode`, `deletePromoCode`.

### 3. Add `getBookingsBySchedule` to convex/bookings.ts
Paste `convex/bookings_addition.ts` into bottom of `convex/bookings.ts`.
Required by driver passengers page.

### 4. Add `getMyVehicle`, `getAllVehicles`, `getFleetStats` to convex/_generated
These are exported from `convex/vehicles.ts` — re-run codegen:
```bash
npx convex dev  # or npx convex deploy
```

### 5. Add `driverEarnings` to convex/_generated/api.ts
The new file `convex/driverEarnings.ts` must be picked up by Convex codegen.
Run `npx convex dev` to regenerate types.

---

## HIGH PRIORITY

### 6. M-Pesa B2C — Real Driver Disbursement
**Current state:** Admin clicks "Disburse" → status set to "disbursed" in DB only.
No money actually moves.

**Steps to implement:**
1. Register for M-Pesa B2C on Safaricom Daraja portal
   - Requires: Business shortcode, M-Pesa certificate, initiator credentials
2. Add env vars:
   ```
   MPESA_B2C_SHORTCODE=
   MPESA_INITIATOR_NAME=
   MPESA_INITIATOR_PASSWORD=
   MPESA_B2C_RESULT_URL=https://transport-me.vercel.app/api/b2c/result
   MPESA_B2C_QUEUE_URL=https://transport-me.vercel.app/api/b2c/timeout
   ```
3. Create `app/api/b2c/disburse/route.ts` using pesafy `mpesa.b2cPayment()`
4. Create `app/api/b2c/result/route.ts` to receive Safaricom callback
5. Update `convex/driverEarnings.ts:markDisbursed` to call the disburse API
   and set status to "processing", then let callback set "disbursed"/"failed"
6. Store `mpesaReference` (B2C ConversationID) on driverEarnings row

### 7. Email Notifications (SRS §2.2, §4.4)
**Current:** Only in-app notifications. No email sent.
**Needed:** Booking confirmation, cancellation, payment receipt emails.
**Steps:**
1. Sign up for Resend (resend.com) — free tier available
2. Add `RESEND_API_KEY` to env
3. Create `convex/email.ts` action using Resend
4. Call from `payments.ts:handleMpesaCallback` (on success)
5. Call from `bookings.ts:cancelBooking`
6. Create HTML email templates for booking confirmation and receipt

### 8. Booking Completion (Trip Lifecycle)
**Current:** Bookings stay "confirmed" forever — never become "completed".
**Needed for:** Users to leave reviews (requires `status === "completed"`).
**Steps:**
1. Add Convex scheduled action (cron job) that runs every hour:
   - Find all confirmed bookings whose schedule status is "arrived"
   - Mark those bookings as "completed"
   - Send `trip_completed` notification
2. Or: Driver marks schedule as "arrived" → mutation marks all bookings as "completed"
   Update `schedules.ts:updateMyScheduleStatus` handler for "arrived" case.

### 9. Admin: Bulk Booking Actions
**Current:** Only single-booking cancel.
**Needed:** Bulk cancel, bulk complete, export to CSV.
**Steps:**
1. Add `bulkCancelBookings` mutation to `convex/admin.ts`
2. Add "select all" checkboxes to admin bookings page
3. CSV export: client-side, map bookings to CSV string → download

### 10. Route Groups / Categories
**Current:** Routes have no grouping.
**Needed per SRS:** Filter by route type (intercity, local, express).
**Steps:**
1. Add `category` field to routes schema: `v.optional(v.string())`
2. Update seed data with categories
3. Add category filter to routes listing page

---

## MEDIUM PRIORITY

### 11. User Profile — Avatar Upload
**Current:** Avatar field exists in schema but no upload UI.
**Steps:**
1. Use Convex file storage (`ctx.storage`)
2. Add upload mutation in `users.ts`
3. Add avatar upload component to user profile page

### 12. Multilingual Support (SRS §6.2)
**Requirement:** English and Swahili support.
**Steps:**
1. Install `next-intl`
2. Create translation files: `messages/en.json`, `messages/sw.json`
3. Wrap app in `NextIntlClientProvider`
4. Add language switcher to header/settings

### 13. Driver Profile — License & Documents
**Current:** License number stored as plain text, unverified.
**Needed:** Admin can upload/verify driver license scan.
**Steps:**
1. Add `licenseDocumentUrl` to userProfiles schema
2. Add document upload UI in admin driver detail view
3. Mark license as verified separately from driver account

### 14. Public Review Display on Route Page
**Current:** Reviews exist in DB but aren't shown on the public route listing.
**Steps:**
1. Import `getRouteReviews` query in `app/routes/[routeId]/page.tsx`
2. Add verified reviews section below route details
3. Show average rating badge on route cards

### 15. Forgot Password Flow (SRS §5.3)
**Current:** `/auth/forgot-password` returns 404.
**Steps:**
1. Create `app/auth/forgot-password/page.tsx`
2. Create `app/auth/reset-password/page.tsx`
3. Use better-auth `forgetPassword` + `resetPassword` API
4. Requires email service (see TODO #7)

### 16. System Settings Page (Admin)
**Current:** `systemSettings` table exists in schema but no admin UI.
**Needed:** Admin can toggle features (e.g. maintenance mode, new registrations).
**Steps:**
1. Create `app/(dashboard)/admin/settings/page.tsx`
2. Create `convex/systemSettings.ts` with get/set mutations
3. Add system check in middleware for maintenance mode flag

### 17. Passenger QR Code — Real Implementation
**Current:** QR code is a placeholder grid in the booking detail page.
**Steps:**
1. Install `react-qr-code`: `bun add react-qr-code`
2. Replace placeholder with `<QRCode value={bookingCode} />`
3. Add download/share button for the QR image

---

## LOW PRIORITY (Advanced Features)

### 18. SMS Notifications (SRS §4.4)
**Requirement:** SMS confirmation for bookings.
**Steps:**
1. Sign up for Africa's Talking or Twilio SMS
2. Add `SMS_API_KEY`, `SMS_SENDER_ID` env vars
3. Create SMS sending action in Convex
4. Send SMS on booking confirmation + payment receipt

### 19. Seat Lock / Hold System
**Current:** Seats selected but not locked — two users can book same seat simultaneously.
**Steps:**
1. Add `seatHolds` table: `{scheduleId, seatNumber, userId, expiresAt}`
2. Add `holdSeats` mutation (expires in 10 min)
3. Add `releaseSeats` mutation
4. Check seat holds in `createBooking` mutation
5. Add Convex cron to expire old holds

### 20. Route Map Integration (SRS §3.2 REQ-6)
**Requirement:** Display route maps.
**Steps:**
1. Add Google Maps or Leaflet to route detail page
2. Store route waypoints as lat/lng arrays in routes schema
3. Display polyline on map for route path

### 21. Booking History Export (SRS §5.1)
**Requirement:** Users can download their booking history.
**Steps:**
1. Add "Export PDF" button to user bookings page
2. Use `jspdf` or `react-pdf` for client-side PDF generation
3. Include booking code, route, date, amount, M-Pesa receipt

### 22. Admin Analytics Dashboard (SRS §2.3 Management)
**Current:** Basic stats only.
**Needed:** Detailed analytics with charts.
**Steps:**
1. Install `recharts` or use existing Chart.js
2. Add peak travel times chart (bookings by hour)
3. Add popular routes chart
4. Add user retention / repeat booking metrics
5. Add revenue by vehicle type breakdown

### 23. Rate Limiting — Persistent Storage (Production)
**Current:** `rateLimit.storage: "memory"` in auth config — resets on function restart.
**Steps:**
1. Replace with Redis-based rate limiting via Upstash
2. Add `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` env vars
3. Use `@upstash/ratelimit` in `convex/auth.ts` config

### 24. Data Privacy & GDPR (SRS §6.3)
**Requirement:** Kenyan Data Protection Act compliance.
**Steps:**
1. Create `app/(public)/privacy/page.tsx` — full privacy policy
2. Create `app/(public)/terms/page.tsx` — terms of service
3. Add cookie consent banner
4. Add "Delete My Account" button in user settings → delete all personal data
5. Create data export function (user can download all their data)

---

## NOTES
- Company name: **Kitui Travellers** (not "TransportMe" — update all UI text)
- Booking codes: format `KT-XXXXX` (not `TM-XXXXX`) to match branding
- Admin commission rate: 15% (hardcoded in `driverEarnings.ts` — move to systemSettings)
- Passenger QR code is used for "payment verification at start of journey" per SRS §1.3
