import posthog from "posthog-js";

if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: "https://us.posthog.com",
    // Include the defaults option as required by PostHog
    defaults: "2025-05-24",
    // Enables capturing unhandled exceptions via Error Tracking
    capture_exceptions: true,
    // Enable session replay (free tier: 5,000 recordings/month)
    session_recording: {
      recordCrossOriginIframes: false,
      maskAllInputs: true,
      maskTextSelector: '[data-ph-mask]',
      blockSelector: '[data-ph-block]',
    },
    // Enable feature flags (free tier: 1M requests/month)
    loaded: (posthog) => {
      if (process.env.NODE_ENV === "development") {
        console.log("PostHog initialized with session replay and feature flags");
      }
    },
    // Capture pageviews automatically
    capture_pageview: true,
    capture_pageleave: true,
    // Turn on debug in development mode
    debug: process.env.NODE_ENV === "development",
    // Persist user across sessions
    persistence: "localStorage+cookie",
    // Enable autocapture for better insights
    autocapture: true,
    // Disable in development if needed (set to false to reduce noise)
    disable_session_recording: process.env.NODE_ENV === "development" && process.env.DISABLE_POSTHOG_RECORDING === "true",
  });
}

// IMPORTANT: Never combine this approach with other client-side PostHog initialization approaches,
// especially components like a PostHogProvider. instrumentation-client.ts is the correct solution
// for initializing client-side PostHog in Next.js 15.3+ apps.
