# PostHog post-wizard report

The wizard has completed a deep integration of your Kitui Travellers transport booking application. PostHog has been integrated using the recommended Next.js 15+ approach with `instrumentation-client.ts` for client-side initialization, along with a server-side client for backend tracking capabilities.

## Integration Summary

The following components were added/modified:

1. **Client-side initialization** (`instrumentation-client.ts`) - PostHog is initialized with automatic pageview capture, exception tracking, and debug mode in development.

2. **Server-side client** (`lib/posthog-server.ts`) - A PostHog Node.js client for server-side event tracking.

3. **Reverse proxy configuration** (`next.config.ts`) - PostHog requests are proxied through `/ingest` to avoid ad blockers.

4. **Environment variables** (`.env.local`) - Added `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST`.

5. **User identification** (`hooks/useAuth.ts`) - Users are automatically identified when they sign in via Clerk, and reset when they sign out.

6. **Event tracking** - 14 custom events have been instrumented across the booking funnel.

## Events Tracked

| Event Name | Description | File Path |
|------------|-------------|-----------|
| `route_searched` | User searches for routes from the homepage using origin, destination, date, and passengers | `app/page.tsx` |
| `route_details_viewed` | User views detailed information about a specific route including schedules | `app/(public)/routes/[routeId]/page.tsx` |
| `booking_started` | User initiates the booking process by clicking 'Book This Route' | `app/(public)/book/[routeId]/page.tsx` |
| `schedule_selected` | User selects a specific schedule/departure time for their journey | `app/(public)/book/[routeId]/page.tsx` |
| `seats_selected` | User selects one or more seats for their booking | `app/(public)/book/[routeId]/page.tsx` |
| `passenger_details_submitted` | User submits passenger details (name, phone, email) for the booking | `app/(public)/book/[routeId]/page.tsx` |
| `promo_code_applied` | User successfully applies a promotional discount code | `app/(public)/book/[routeId]/page.tsx` |
| `payment_initiated` | User selects a payment method and initiates payment process | `app/(public)/book/[routeId]/page.tsx` |
| `booking_completed` | Booking is successfully confirmed after payment - key conversion event | `app/(public)/book/[routeId]/page.tsx` |
| `booking_cancelled` | User cancels an existing booking - churn indicator event | `app/(dashboard)/dashboard/bookings/[bookingId]/page.tsx` |
| `booking_searched` | User searches for a booking using a booking code | `app/(public)/search/page.tsx` |
| `contact_form_submitted` | User submits the contact form with a message/inquiry | `app/(public)/contact/page.tsx` |
| `profile_updated` | User updates their profile information (name, email, phone) | `app/(dashboard)/dashboard/profile/page.tsx` |
| `ticket_downloaded` | User downloads their booking ticket as a PDF | `app/(dashboard)/dashboard/bookings/[bookingId]/page.tsx` |

## Error Tracking

PostHog exception tracking has been enabled globally via `capture_exceptions: true` in the client initialization. Additionally, explicit error tracking has been added to:

- Booking creation failures
- Profile update failures
- Booking cancellation failures

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

### Dashboard

- [Analytics basics](https://us.posthog.com/project/279881/dashboard/985531) - Core analytics dashboard with conversion funnels, booking trends, and engagement metrics

### Insights

- [Booking Funnel - Full Journey](https://us.posthog.com/project/279881/insights/tu261cV7) - Conversion funnel from route search to booking completion
- [Daily Bookings Completed](https://us.posthog.com/project/279881/insights/ZtMDTSk6) - Number of completed bookings per day over the last 30 days
- [Booking Cancellations (Churn)](https://us.posthog.com/project/279881/insights/L7WYyhmz) - Tracks booking cancellations as a key churn indicator
- [Revenue by Route](https://us.posthog.com/project/279881/insights/zoNm2t8Z) - Total booking revenue broken down by origin-destination route
- [User Engagement Events](https://us.posthog.com/project/279881/insights/froQGlcN) - Overview of key user engagement events

## Files Created/Modified

| File | Action |
|------|--------|
| `instrumentation-client.ts` | Created |
| `lib/posthog-server.ts` | Created |
| `.env.local` | Modified (added PostHog env vars) |
| `next.config.ts` | Modified (added rewrites for proxy) |
| `hooks/useAuth.ts` | Modified (added user identification) |
| `app/page.tsx` | Modified (added route_searched event) |
| `app/(public)/routes/[routeId]/page.tsx` | Modified (added route_details_viewed event) |
| `app/(public)/book/[routeId]/page.tsx` | Modified (added booking flow events) |
| `app/(public)/search/page.tsx` | Modified (added booking_searched event) |
| `app/(public)/contact/page.tsx` | Modified (added contact_form_submitted event) |
| `app/(dashboard)/dashboard/profile/page.tsx` | Modified (added profile_updated event) |
| `app/(dashboard)/dashboard/bookings/[bookingId]/page.tsx` | Modified (added booking_cancelled, ticket_downloaded events) |

## Packages Installed

- `posthog-js` - Client-side PostHog SDK
- `posthog-node` - Server-side PostHog SDK
