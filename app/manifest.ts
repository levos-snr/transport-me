// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: app/manifest.ts
// ACTION:    CREATE NEW — this file does not exist yet
// RESULT:    Generates /manifest.json → enables PWA "Add to Home Screen"
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name:             "Kitui Travellers",
    short_name:       "KT Booking",
    description:      "Book bus, matatu, and coach tickets across Kitui and Eastern Kenya",
    start_url:        "/",
    display:          "standalone",
    background_color: "#0b1120",
    theme_color:      "#f97316",
    orientation:      "portrait-primary",
    lang:             "en-KE",
    categories:       ["travel", "transportation"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
