import { PostHog } from "posthog-node";

let posthogClient: PostHog | null = null;

export function getPostHogClient() {
  if (!posthogClient && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    posthogClient = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return posthogClient;
}

/**
 * Track server-side event
 */
export async function trackServerEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, any>
) {
  const client = getPostHogClient();
  if (client) {
    client.capture({
      distinctId,
      event,
      properties: {
        ...properties,
        $lib: "posthog-node",
        $lib_version: "5.19.0",
      },
    });
    await client.shutdown();
  }
}

/**
 * Identify user on server
 */
export async function identifyServerUser(
  distinctId: string,
  properties?: Record<string, any>
) {
  const client = getPostHogClient();
  if (client) {
    client.identify({
      distinctId,
      properties,
    });
    await client.shutdown();
  }
}

/**
 * Get feature flag value on server
 */
export async function getServerFeatureFlag(
  distinctId: string,
  flagKey: string
): Promise<boolean | string | undefined> {
  const client = getPostHogClient();
  if (client) {
    const result = await client.isFeatureEnabled(flagKey, distinctId);
    await client.shutdown();
    return result;
  }
  return undefined;
}

export async function shutdownPostHog() {
  if (posthogClient) {
    await posthogClient.shutdown();
    posthogClient = null;
  }
}
