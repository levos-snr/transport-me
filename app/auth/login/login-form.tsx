"use client";

/**
 * app/auth/login/login-form.tsx
 *
 * Client component for the login form.
 * Separated from page.tsx so that useSearchParams() is safely
 * inside a Suspense boundary.
 */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginFormValues } from "@/lib/validations";
import { authClient } from "@/lib/auth-client";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? "/dashboard";

  const [showPassword, setShowPassword] = React.useState(false);
  const [isRedirecting, setIsRedirecting] = React.useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const result = await authClient.signIn.email({
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      });

      if (result.error) {
        const msg = (result.error.message ?? "").toLowerCase();

        if (msg.includes("password") || msg.includes("credentials") || msg.includes("invalid")) {
          setError("password", { message: "Incorrect email or password." });
          setError("email", { message: " " }); // highlights field, no duplicate text
        } else if (msg.includes("banned")) {
          toast.error("Account suspended", {
            description: "Contact support@transportme.co.ke for assistance.",
            duration: 8000,
          });
        } else if (msg.includes("rate") || result.error.status === 429) {
          toast.warning("Too many attempts", {
            description: "Please wait a minute and try again.",
          });
        } else {
          toast.error("Sign in failed", {
            description: result.error.message || "Please try again.",
          });
        }
        return;
      }

      toast.success("Welcome back!", { description: "Taking you to your dashboard…" });
      setIsRedirecting(true);
      router.push(from);
      router.refresh();
    } catch {
      toast.error("Connection error", {
        description: "Check your internet connection and try again.",
      });
    }
  };

  const isPending = isSubmitting || isRedirecting;

  return (
    <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="space-y-1">
        <h1
          className="text-3xl font-black text-foreground tracking-tight"
          style={{ fontFamily: "var(--font-syne)" }}
        >
          Sign in
        </h1>
        <p className="text-sm text-muted-foreground">
          Good to have you back — enter your details below.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="email"
            className="block text-xs font-semibold uppercase tracking-widest text-muted-foreground"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            placeholder="you@example.com"
            disabled={isPending}
            {...register("email")}
            className={cn(
              "w-full h-12 px-4 rounded-xl border bg-card text-sm text-foreground font-mono",
              "placeholder:text-muted-foreground/50 placeholder:font-sans",
              "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary",
              "disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200",
              errors.email && errors.email.message?.trim()
                ? "border-destructive ring-1 ring-destructive/30"
                : "border-input",
            )}
          />
          {errors.email && errors.email.message?.trim() && (
            <p className="text-xs text-destructive font-medium animate-in fade-in slide-in-from-top-1 duration-200">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-widest text-muted-foreground"
            >
              Password
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
              tabIndex={isPending ? -1 : 0}
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              disabled={isPending}
              {...register("password")}
              className={cn(
                "w-full h-12 px-4 pr-12 rounded-xl border bg-card text-sm text-foreground",
                "placeholder:text-muted-foreground/50",
                "focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary",
                "disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200",
                errors.password && errors.password.message?.trim()
                  ? "border-destructive ring-1 ring-destructive/30"
                  : "border-input",
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              disabled={isPending}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors rounded disabled:pointer-events-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && errors.password.message?.trim() && (
            <p className="text-xs text-destructive font-medium animate-in fade-in slide-in-from-top-1 duration-200">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember me — custom animated checkbox */}
        <label className="flex items-center gap-3 cursor-pointer group select-none">
          <div className="relative shrink-0">
            <input
              type="checkbox"
              disabled={isPending}
              {...register("rememberMe")}
              className="sr-only peer"
            />
            <div
              className={cn(
                "w-5 h-5 rounded-md border-2 border-input bg-card",
                "peer-checked:bg-primary peer-checked:border-primary",
                "group-hover:border-primary/50 transition-all duration-150",
              )}
            />
            <svg
              className="absolute inset-0 w-5 h-5 text-primary-foreground opacity-0 peer-checked:opacity-100 transition-opacity duration-150 pointer-events-none"
              viewBox="0 0 20 20"
              fill="none"
            >
              <path
                d="M5 10l4 4 6-7"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
            Keep me signed in for 30 days
          </span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className={cn(
            "relative w-full h-12 rounded-xl font-bold text-sm overflow-hidden",
            "bg-primary text-primary-foreground",
            "hover:bg-primary/90 active:scale-[0.98]",
            "disabled:opacity-70 disabled:cursor-not-allowed disabled:scale-100",
            "transition-all duration-200 shadow-lg shadow-primary/25",
          )}
        >
          {isPending && (
            <span className="absolute inset-0 animate-shimmer pointer-events-none" />
          )}
          <span className="relative flex items-center justify-center gap-2">
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {isRedirecting ? "Redirecting…" : "Signing in…"}
              </>
            ) : (
              "Sign In"
            )}
          </span>
        </button>
      </form>

      {/* Divider */}
      <div className="relative flex items-center gap-4">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs text-muted-foreground font-mono">NEW HERE?</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Create account */}
      <Link
        href="/auth/signup"
        className={cn(
          "flex items-center justify-center w-full h-12 rounded-xl",
          "border-2 border-border text-sm font-bold text-foreground",
          "hover:border-primary/50 hover:bg-primary/5 hover:text-primary",
          "transition-all duration-200 group",
        )}
      >
        Create a free account
        <span className="ml-2 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
          →
        </span>
      </Link>
    </div>
  );
}
