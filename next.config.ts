// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: next.config.ts   (project root — same level as package.json)
// REPLACES:  existing next.config.ts
//
// FIXES:
//   1. Removed `eslint` key — no longer valid in next.config.ts (Next.js 16)
//      ESLint config belongs in .eslintrc.json / eslint.config.mjs
//   2. Removed /_next/static Cache-Control header override — Next.js sets
//      immutable headers on static assets automatically; overriding it breaks
//      Turbopack's dev-mode incremental rebuilds
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ── PPR / Cache Components ───────────────────────────────────────────────
  // Enables 'use cache' directive + Partial Prerendering.
  // NOTE: Route segment configs (export const dynamic / runtime) are NOT
  // compatible with cacheComponents. Remove them from any route file.
  cacheComponents: true,

  // ── TypeScript ────────────────────────────────────────────────────────────
  typescript: {
    ignoreBuildErrors: false,
  },

  compress: true,

  // ── Image Optimization ────────────────────────────────────────────────────
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "h8DxKfmAPhn8O0p3.public.blob.vercel-storage.com",
      },
      { protocol: "https", hostname: "*.convex.cloud" },
      { protocol: "https", hostname: "*.convex.site" },
    ],
    formats:         ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  // ── Bundle optimization ───────────────────────────────────────────────────
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@phosphor-icons/react",
      "sonner",
    ],
  },

  // ── Security + Streaming Headers ─────────────────────────────────────────
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options",    value: "nosniff" },
          { key: "X-Frame-Options",           value: "DENY" },
          { key: "X-DNS-Prefetch-Control",    value: "on" },
          { key: "Referrer-Policy",           value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy",        value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
          { key: "X-Accel-Buffering",         value: "no" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Content-Type",  value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
      // ⚠️  DO NOT add /_next/static Cache-Control here.
      //     Next.js manages immutable caching for static assets automatically.
      //     Overriding it breaks Turbopack's incremental rebuilds in dev mode.
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
    ];
  },
};

export default nextConfig;
