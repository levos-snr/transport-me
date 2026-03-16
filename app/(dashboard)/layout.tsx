/**
 * app/(dashboard)/layout.tsx
 *
 * !! NO "use client" HERE !!
 * !! NO hooks HERE !!
 * !! NO useQuery HERE !!
 *
 * This is intentionally a SERVER COMPONENT.
 *
 * The Convex error "Could not find Convex client!" happens when useQuery()
 * is called inside a file that Next.js executes during SSR/layout rendering,
 * before the ConvexClientProvider has hydrated on the client.
 *
 * The fix: this layout renders nothing but <DashboardShell>, a "use client"
 * component in components/dashboard/shell.tsx. That component IS allowed to
 * call useQuery because React guarantees it runs inside the provider tree.
 */

import { DashboardShell } from "@/components/dashboard/shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
