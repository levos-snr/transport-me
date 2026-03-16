/**
 * app/auth/login/page.tsx
 *
 * FIX: `export const metadata` cannot appear in a "use client" file.
 * Solution: this file is a SERVER component (no "use client" directive)
 * that exports metadata and renders the client LoginContent component.
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { LoginContent } from "./login-content";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full flex items-center justify-center min-h-[60vh]">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
