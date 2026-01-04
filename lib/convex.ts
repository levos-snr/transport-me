"use client";

import { ConvexReactClient } from "convex/react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL || "";

if (!convexUrl && typeof window !== "undefined") {
  console.warn(
    "NEXT_PUBLIC_CONVEX_URL is not set. Please add it to your .env.local file.\n" +
    "Run 'npx convex dev' to get your Convex URL."
  );
}

export const convex = new ConvexReactClient(convexUrl);

