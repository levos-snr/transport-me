"use client";

import React, { useEffect } from "react";
import posthog from "posthog-js";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * PostHog Analytics Utility
 * Provides helper functions for tracking events throughout the app
 */

// Check if PostHog is available
export const isPostHogEnabled = () => {
  return typeof window !== "undefined" && process.env.NEXT_PUBLIC_POSTHOG_KEY;
};

/**
 * Track a custom event
 */
export const trackEvent = (eventName: string, properties?: Record<string, any>) => {
  if (isPostHogEnabled()) {
    posthog.capture(eventName, {
      ...properties,
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * Track page view
 */
export const trackPageView = (pathname: string, searchParams?: URLSearchParams) => {
  if (isPostHogEnabled()) {
    const url = searchParams ? `${pathname}?${searchParams.toString()}` : pathname;
    posthog.capture("$pageview", {
      $current_url: window.location.origin + url,
      pathname,
    });
  }
};

/**
 * Identify a user
 */
export const identifyUser = (userId: string, properties?: Record<string, any>) => {
  if (isPostHogEnabled()) {
    posthog.identify(userId, properties);
  }
};

/**
 * Reset user identification (on logout)
 */
export const resetUser = () => {
  if (isPostHogEnabled()) {
    posthog.reset();
  }
};

/**
 * Get feature flag value
 */
export const getFeatureFlag = async (flagKey: string): Promise<boolean | string | undefined> => {
  if (isPostHogEnabled()) {
    return posthog.isFeatureEnabled(flagKey);
  }
  return undefined;
};

/**
 * Check if feature flag is enabled
 */
export const isFeatureEnabled = async (flagKey: string): Promise<boolean> => {
  if (isPostHogEnabled()) {
    const flag = await posthog.isFeatureEnabled(flagKey);
    return flag === true;
  }
  return false;
};

/**
 * React hook for automatic page view tracking
 */
export function usePostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isPostHogEnabled()) {
      trackPageView(pathname, searchParams);
    }
  }, [pathname, searchParams]);
}

/**
 * React hook for feature flags
 */
export function useFeatureFlag(flagKey: string, defaultValue: boolean = false) {
  const [enabled, setEnabled] = React.useState(defaultValue);

  useEffect(() => {
    if (isPostHogEnabled()) {
      posthog.onFeatureFlags(() => {
        const flag = posthog.isFeatureEnabled(flagKey);
        setEnabled(flag === true);
      });
      
      // Initial check
      posthog.isFeatureEnabled(flagKey).then((flag) => {
        setEnabled(flag === true);
      });
    }
  }, [flagKey]);

  return enabled;
}

