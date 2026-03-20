// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: app/auth/layout.tsx
// REPLACES:  existing app/auth/layout.tsx
// WHY:       Split into server layout (metadata) + client AuthShell component.
//            "use client" in a layout blocks metadata export — this fixes that.
// DEPENDS ON: app/auth/auth-shell.tsx  (CREATE that file too)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import type { Metadata } from "next";
import { AuthShell } from "./auth-shell";

export const metadata: Metadata = {
  robots: { index: false }, // auth pages should not be indexed by Google
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
