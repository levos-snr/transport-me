"use client";
/**
 * app/auth/reset-password/page.tsx
 * Kitui Travellers — Reset Password
 * Handles the ?token= link sent by better-auth forgetPassword.
 */
import React, { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { ArrowLeft, Eye, EyeOff, Loader2, CheckCircle2, KeyRound } from "lucide-react";

function ResetPasswordContent() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";

  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [showPw, setShowPw] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    if (!token) {
      setError("Invalid or missing reset token. Please request a new link.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await authClient.resetPassword({ newPassword: password, token });
      setDone(true);
      setTimeout(() => router.push("/auth/login"), 3000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Reset failed. Your link may have expired — please request a new one."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to Login
        </Link>

        <div>
          <h1
            className="text-2xl font-black text-foreground"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            New Password
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Choose a strong password for your account.
          </p>
        </div>

        {!token ? (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-center space-y-3">
            <p className="text-sm font-medium text-destructive">Invalid or expired reset link</p>
            <Link
              href="/auth/forgot-password"
              className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90"
            >
              Request New Link
            </Link>
          </div>
        ) : done ? (
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-6 text-center space-y-3">
            <CheckCircle2 className="size-10 text-emerald-400 mx-auto" />
            <div>
              <p className="font-bold text-foreground">Password reset!</p>
              <p className="text-sm text-muted-foreground mt-1">Redirecting you to login…</p>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {[
              { label: "New Password", id: "password", value: password, setter: setPassword },
              { label: "Confirm Password", id: "confirm", value: confirm, setter: setConfirm },
            ].map(({ label, id, value, setter }) => (
              <div key={id} className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {label}
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                  <input
                    type={showPw ? "text" : "password"}
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    required
                    minLength={8}
                    placeholder="Min. 8 characters"
                    className="w-full h-11 pl-9 pr-10 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all placeholder:text-muted-foreground/50"
                  />
                  {id === "password" && (
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {error && (
              <p className="text-xs text-destructive bg-destructive/10 border border-destructive/20 px-3 py-2 rounded-xl">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading || !password || !confirm}
              className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
