import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Syne } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ConvexClientProvider } from "./ConvexClientProvider";
import { getToken } from "@/lib/auth-server";
import { headers } from "next/headers";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/toaster";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["300", "400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)",  color: "#0b1120" },
  ],
};

export const metadata: Metadata = {
  title: {
    default:  "TransportMe – Your Journey, Our Priority",
    template: "%s | TransportMe",
  },
  description:
    "Book bus, matatu, and coach tickets across Kitui and Eastern Kenya. Real-time seat availability, instant booking codes, and seamless travel experience.",
  keywords: ["bus booking", "matatu", "kitui transport", "kenya travel", "booking"],
  authors: [{ name: "TransportMe" }],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Fetch the auth token server-side so Convex has it immediately on first render
  // (avoids a flash of unauthenticated state)
  let initialToken: string | null = null;
  try {
    initialToken = await getToken({ headers: await headers() });
  } catch {
    // No active session — fine for public pages
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          syne.variable,
          jetbrainsMono.variable,
          "font-mono antialiased bg-background text-foreground",
        )}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {/*
           * ConvexClientProvider wraps everything so that any "use client"
           * component in the tree can safely call useQuery / useMutation.
           * The DashboardShell (components/dashboard/shell.tsx) relies on this.
           */}
          <ConvexClientProvider initialToken={initialToken}>
            {children}
            <Toaster />
          </ConvexClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
