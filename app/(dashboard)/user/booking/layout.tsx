/**
 * app/(dashboard)/user/booking/layout.tsx
 *
 * Simple pass-through layout. No generateMetadata needed here —
 * the root app/layout.tsx already handles global metadata.
 *
 * NOTE: The previous version called connection() in generateMetadata,
 * which itself CAUSED the "metadata depends on request data" error
 * that cacheComponents enforces. With cacheComponents removed from
 * next.config.ts, this layout can be a plain pass-through.
 */
export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
