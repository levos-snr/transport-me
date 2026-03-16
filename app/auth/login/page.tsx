/**
 * app/auth/login/page.tsx
 *
 * FIX: useSearchParams() must be inside a <Suspense> boundary in Next.js 15+.
 * Without it, the entire page fails to render → 404.
 */

import React, { Suspense } from "react";
import { LoginForm } from "./login-form";
import { Loader2 } from "lucide-react";

export const metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full flex items-center justify-center min-h-[60vh]">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
