// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: app/sitemap.ts
// ACTION:    CREATE NEW — this file does not exist yet
// RESULT:    Generates /sitemap.xml — submit this URL to Google Search Console
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kuittravellers.co.ke";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: BASE_URL,                    lastModified: now, changeFrequency: "daily",   priority: 1.0 },
    { url: `${BASE_URL}/routes`,        lastModified: now, changeFrequency: "hourly",  priority: 0.9 },
    { url: `${BASE_URL}/about`,         lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/contact`,       lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/terms`,         lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE_URL}/privacy`,       lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE_URL}/auth/login`,    lastModified: now, changeFrequency: "yearly",  priority: 0.4 },
    { url: `${BASE_URL}/auth/signup`,   lastModified: now, changeFrequency: "yearly",  priority: 0.5 },
  ];
}
