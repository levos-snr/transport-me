// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE PATH: lib/utils.ts
// REPLACES:  existing lib/utils.ts
// WHY:       Centralises 40+ duplicated inline helpers that were scattered
//            across admin, driver, user, payment, and chat pages.
//            After replacing, update import sites to:
//              import { fmtKES, fmtDuration, ... } from "@/lib/utils"
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// ── Class merging (unchanged) ─────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ── Currency ──────────────────────────────────────────────────────────────
/**
 * Format a number as KES currency.
 * Replaces the `fmt(n)` / `KES ${n.toLocaleString()}` pattern used everywhere.
 * @example fmtKES(1500) → "KES 1,500"
 */
export function fmtKES(amount: number): string {
  return `KES ${amount.toLocaleString("en-KE")}`;
}

// ── Duration ──────────────────────────────────────────────────────────────
/**
 * Format minutes into a human-readable duration string.
 * Replaces Math.floor(mins/60) + mins%60 patterns.
 * @example fmtDuration(210) → "3h 30m"
 * @example fmtDuration(45)  → "45m"
 */
export function fmtDuration(minutes: number): string {
  const h = Math.floor(Math.abs(minutes) / 60);
  const m = Math.abs(minutes) % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// ── Dates ─────────────────────────────────────────────────────────────────
/**
 * Format a timestamp as a short Kenyan-locale date.
 * @example fmtDate(1700000000000) → "14 Nov 2023"
 */
export function fmtDate(
  timestamp: number,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" },
): string {
  return new Date(timestamp).toLocaleDateString("en-KE", options);
}

/**
 * Format a timestamp as a Kenyan-locale date + time.
 * @example fmtDateTime(1700000000000) → "14 Nov 2023, 06:00 AM"
 */
export function fmtDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("en-KE", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

// ── Strings ───────────────────────────────────────────────────────────────
/**
 * Return the first name from a full name string.
 * @example firstName("Jane Muthoni") → "Jane"
 */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/**
 * Generate 1–2 character initials from a name or email.
 * @example initials("Jane Muthoni", null) → "JM"
 * @example initials(null, "jane@example.com") → "J"
 */
export function initials(
  name:  string | null | undefined,
  email: string | null | undefined,
): string {
  if (name) {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();
  }
  if (email) return email[0].toUpperCase();
  return "KT";
}

/**
 * Derive a display name from a profile, falling back gracefully.
 * Replaces the repeated ternary chains in profile pages.
 */
export function displayName(profile: {
  fullName?: string | null;
  email?:    string | null;
  phone?:    string | null;
}): string {
  if (profile.fullName) return profile.fullName;
  if (profile.email)    return profile.email.split("@")[0].replace(/[._-]/g, " ");
  if (profile.phone)    return profile.phone;
  return "Kitui Traveller";
}

// ── Time ──────────────────────────────────────────────────────────────────
/**
 * Return a contextual greeting based on the current hour.
 */
export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

/**
 * Format minutes relative to now — used in driver agent countdown cards.
 * @example formatMins(15)  → "in 15m"
 * @example formatMins(-5)  → "5m ago"
 * @example formatMins(0.3) → "now"
 */
export function formatMins(mins: number): string {
  if (Math.abs(mins) < 1) return "now";
  const abs  = Math.abs(Math.round(mins));
  const h    = Math.floor(abs / 60);
  const m    = abs % 60;
  const sign = mins < 0 ? "ago" : "in";
  if (h > 0) return `${h}h ${m}m ${sign}`;
  return `${m}m ${sign}`;
}

// ── Phone (M-Pesa) ────────────────────────────────────────────────────────
/**
 * Normalize any Kenyan phone number to the 2547XXXXXXXX format Daraja requires.
 * Replaces the toApiFormat() function that was inlined in PaymentModal.
 * @example toApiPhone("0712345678")  → "254712345678"
 * @example toApiPhone("+254712345678") → "254712345678"
 */
export function toApiPhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("254") && d.length === 12) return d;
  if (d.startsWith("0")   && d.length === 10) return "254" + d.slice(1);
  if (d.length === 9)                          return "254" + d;
  return d;
}

/**
 * Format a phone number for display: "0712 345 678"
 * Replaces formatForDisplay() in PaymentModal.
 */
export function formatPhoneDisplay(raw: string): string {
  const d     = raw.replace(/\D/g, "");
  const local = d.startsWith("254") ? "0" + d.slice(3) : d;
  if (local.length <= 4) return local;
  if (local.length <= 7) return `${local.slice(0, 4)} ${local.slice(4)}`;
  return `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7, 10)}`;
}

/**
 * Return true if the phone number is a valid Safaricom Kenya number.
 * Replaces isValidKenyanPhone() in PaymentModal.
 */
export function isValidKenyanPhone(phone: string): boolean {
  return /^2547\d{8}$/.test(toApiPhone(phone));
}
