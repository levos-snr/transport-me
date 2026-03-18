/**
 * app/(dashboard)/user/booking/[routeId]/page.tsx
 *
 * FIX 1: Booking page is now inside the (dashboard) group so the sidebar
 * stays visible throughout the booking flow.
 *
 * The actual booking logic lives in the existing app/booking/[routeId]/page.tsx.
 * We re-export it here so:
 *   /user/booking/[routeId]  →  authenticated user flow (with sidebar)
 *   /booking/[routeId]       →  still works (public redirect to login if needed)
 */
export { default } from "@/app/booking/[routeId]/page";
