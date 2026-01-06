# PostHog Integration Guide

This document describes the PostHog analytics integration in the Kitui Travellers booking system.

## Overview

PostHog is fully integrated throughout the application, providing:
- **Product Analytics**: Track user behavior and conversions
- **Session Replay**: Record user sessions (5,000/month free)
- **Feature Flags**: A/B testing and feature toggles (1M requests/month free)
- **Error Tracking**: Automatic exception capture
- **User Identification**: Automatic user tracking with Clerk integration

## Setup

### Environment Variables

Add these to your `.env.local`:

```env
NEXT_PUBLIC_POSTHOG_KEY=your_posthog_project_key
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

### Free Tier Limits

- 1,000,000 events/month for analytics
- 5,000 session recordings/month
- 1,000,000 feature flag requests/month
- 1,500 survey responses/month
- 100,000 exceptions/month for error tracking

## Usage

### Client-Side Tracking

#### Page View Tracking

Automatically track page views using the hook:

```tsx
import { usePostHogPageView } from "@/lib/posthog";

function MyPage() {
  usePostHogPageView(); // Automatically tracks page views
  return <div>...</div>;
}
```

#### Custom Event Tracking

```tsx
import { trackEvent } from "@/lib/posthog";

function MyComponent() {
  const handleClick = () => {
    trackEvent("button_clicked", {
      button_name: "book_now",
      page: "home",
    });
  };
  
  return <button onClick={handleClick}>Book Now</button>;
}
```

#### User Identification

User identification is automatically handled via the `useAuth` hook. When users sign in, they are automatically identified with:
- User ID
- Email
- Name
- Phone
- Role (user/staff/admin)

#### Feature Flags

```tsx
import { useFeatureFlag } from "@/lib/posthog";

function MyComponent() {
  const isNewFeatureEnabled = useFeatureFlag("new-booking-flow", false);
  
  return (
    <div>
      {isNewFeatureEnabled ? (
        <NewBookingFlow />
      ) : (
        <OldBookingFlow />
      )}
    </div>
  );
}
```

Or check flags programmatically:

```tsx
import { isFeatureEnabled } from "@/lib/posthog";

const enabled = await isFeatureEnabled("new-feature");
```

### Server-Side Tracking

For API routes and server components:

```tsx
import { trackServerEvent } from "@/lib/posthog-server";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  
  // Track server event
  await trackServerEvent(userId, "api_endpoint_called", {
    endpoint: "/api/example",
    method: "POST",
  });
  
  return NextResponse.json({ success: true });
}
```

### Server-Side Feature Flags

```tsx
import { getServerFeatureFlag } from "@/lib/posthog-server";

export async function GET(req: NextRequest) {
  const { userId } = await auth();
  const flag = await getServerFeatureFlag(userId, "new-feature");
  
  if (flag) {
    // New feature logic
  }
}
```

## Tracked Events

### Booking Flow Events

- `booking_started` - User starts booking process
- `schedule_selected` - User selects a travel schedule
- `seats_selected` - User selects seats
- `passenger_details_submitted` - User submits passenger information
- `promo_code_applied` - User applies a promo code
- `payment_initiated` - User initiates payment
- `booking_completed` - **Key conversion event** - Booking successfully completed
- `booking_error` - Error during booking process

### Search & Navigation Events

- `route_searched` - User searches for routes
- `route_card_clicked` - User clicks on a route card
- `route_details_viewed` - User views route details
- `booking_searched` - User searches for existing booking

### User Actions

- `profile_updated` - User updates their profile
- `booking_cancelled` - User cancels a booking
- `ticket_downloaded` - User downloads booking ticket
- `contact_form_submitted` - User submits contact form

### Admin/Staff Events

- `staff_invited` - Admin invites staff member (server-side)

### Payment Events

- `payment_processed` - Payment successfully processed (server-side)

## Session Replay

Session replay is automatically enabled for all users. To mask sensitive data:

```tsx
// Mask specific elements
<div data-ph-mask>Credit Card: 1234-5678-9012-3456</div>

// Block elements from recording
<div data-ph-block>Sensitive Content</div>
```

## Feature Flags Setup

1. Go to PostHog dashboard → Feature Flags
2. Create a new feature flag (e.g., `new-booking-flow`)
3. Set rollout percentage or specific users
4. Use in code as shown above

## Best Practices

1. **Use descriptive event names**: Use snake_case and be specific
2. **Include context**: Always include relevant properties
3. **Track conversions**: Mark key events like `booking_completed`
4. **Respect privacy**: Mask sensitive data in session replay
5. **Use feature flags**: Test new features safely with flags
6. **Monitor limits**: Keep an eye on free tier usage

## Files Structure

- `instrumentation-client.ts` - PostHog client initialization
- `lib/posthog.ts` - Client-side PostHog utilities
- `lib/posthog-server.ts` - Server-side PostHog utilities
- `hooks/usePostHog.ts` - React hooks for PostHog
- `hooks/useAuth.ts` - Auto user identification
- `next.config.ts` - PostHog reverse proxy configuration

## Troubleshooting

### PostHog not tracking

1. Check environment variables are set
2. Verify PostHog key is correct
3. Check browser console for errors
4. Ensure `instrumentation-client.ts` is in project root

### Feature flags not working

1. Verify flag is created in PostHog dashboard
2. Check flag key matches exactly
3. Ensure user is identified (for user-specific flags)
4. Wait a few seconds for flags to load

### Session replay not recording

1. Check free tier limit (5,000/month)
2. Verify `session_recording` is enabled in config
3. Check browser console for errors

## Resources

- [PostHog Documentation](https://posthog.com/docs)
- [Next.js Integration Guide](https://posthog.com/docs/libraries/next-js)
- [Feature Flags Guide](https://posthog.com/docs/feature-flags)
- [Session Replay Guide](https://posthog.com/docs/session-replay)

