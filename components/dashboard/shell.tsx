"use client";

/**
 * components/dashboard/shell.tsx
 *
 * LOGOUT FIX:
 *   The official @convex-dev/better-auth recommendation is to call
 *   `location.reload()` after sign-out. This is the only reliable way to:
 *     1. Stop all live Convex query subscriptions (they keep firing otherwise)
 *     2. Reset the Convex client's internal auth token cache
 *     3. Prevent the "Unauthenticated" ConvexError spam in logs
 *
 *   After reload, the proxy sees no session cookie and redirects to /auth/login.
 *   No need for router.push() — the proxy handles it.
 *
 * HOOKS FIX:
 *   useQuery is always called unconditionally (Rules of Hooks).
 *   "skip" is passed when auth isn't ready, preventing Unauthenticated errors.
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bus, LayoutDashboard, Map, Ticket, Bell, User, LogOut,
  Moon, Sun, Menu, X, Users, Settings, BarChart3, Car,
  Calendar, Star, ShieldCheck, Loader2, Wallet,
} from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { useTheme } from "@/components/providers/theme-provider";
import { useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";

const USER_NAV = [
  { href: "/user/dashboard",     icon: LayoutDashboard, label: "Dashboard"     },
  { href: "/user/routes",        icon: Map,             label: "Browse Routes" },
  { href: "/user/bookings",      icon: Ticket,          label: "My Bookings"   },
  { href: "/user/spending",      icon: Wallet,          label: "My Spending"   },
  { href: "/user/notifications", icon: Bell,            label: "Notifications" },
  { href: "/user/profile",       icon: User,            label: "Profile"       },
];

const DRIVER_NAV = [
  { href: "/driver/dashboard",   icon: LayoutDashboard, label: "Dashboard"   },
  { href: "/driver/schedule",    icon: Calendar,        label: "My Schedule" },
  { href: "/driver/passengers",  icon: Users,           label: "Passengers"  },
  { href: "/driver/earnings",    icon: BarChart3,       label: "Earnings"    },
  { href: "/driver/vehicle",     icon: Car,             label: "My Vehicle"  },
  { href: "/driver/profile",     icon: User,            label: "Profile"     },
];

const ADMIN_NAV = [
  { href: "/admin/dashboard",    icon: LayoutDashboard, label: "Dashboard"   },
  { href: "/admin/routes",       icon: Map,             label: "Routes"      },
  { href: "/admin/schedules",    icon: Calendar,        label: "Schedules"   },
  { href: "/admin/vehicles",     icon: Bus,             label: "Vehicles"    },
  { href: "/admin/bookings",     icon: Ticket,          label: "Bookings"    },
  { href: "/admin/users",        icon: Users,           label: "Users"       },
  { href: "/admin/drivers",      icon: ShieldCheck,     label: "Drivers"     },
  { href: "/admin/reviews",      icon: Star,            label: "Reviews"     },
  { href: "/admin/promos",       icon: BarChart3,       label: "Promotions"  },
  { href: "/admin/reports",      icon: BarChart3,       label: "Reports"     },
  { href: "/admin/settings",     icon: Settings,        label: "Settings"    },
];

type NavItem      = { href: string; icon: React.ElementType; label: string };
type ProfileShape = { accountType: string } | null;

function SidebarInner({
  navItems, profile, onClose, onSignOut, signingOut, theme, onToggleTheme,
}: {
  navItems:      NavItem[];
  profile:       ProfileShape;
  onClose?:      () => void;
  onSignOut:     () => void;
  signingOut:    boolean;
  theme:         string;
  onToggleTheme: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      <div className="flex items-center justify-between h-16 px-4 border-b border-sidebar-border shrink-0">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-primary text-primary-foreground">
            <Bus className="size-3.5" />
          </div>
          <span className="font-black text-sm" style={{ fontFamily: "var(--font-syne)" }}>
            Transport<span className="text-primary">Me</span>
          </span>
        </Link>
        {onClose && (
          <button onClick={onClose} className="p-1.5 rounded text-muted-foreground hover:bg-muted lg:hidden">
            <X className="size-4" />
          </button>
        )}
      </div>

      {profile && (
        <div className="px-4 py-3 border-b border-sidebar-border shrink-0">
          <span className={cn(
            "text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded-md",
            profile.accountType === "admin"  && "bg-destructive/20 text-destructive",
            profile.accountType === "driver" && "bg-blue-500/20 text-blue-400",
            profile.accountType === "user"   && "bg-primary/20 text-primary",
          )}>
            {profile.accountType}
          </span>
        </div>
      )}

      <nav className="flex-1 px-2 py-3 overflow-y-auto space-y-0.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href} href={href} onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                active
                  ? "bg-primary/15 text-primary font-semibold"
                  : "text-sidebar-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              <Icon className={cn("size-4 shrink-0", active && "text-primary")} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border shrink-0 space-y-1.5">
        <button
          onClick={onToggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors"
        >
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>

        <div className="rounded-xl border border-border p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {profile ? (
                <>
                  <p className="text-xs font-semibold truncate text-foreground">{profile.accountType}</p>
                  <p className="text-xs text-muted-foreground truncate">Account active</p>
                </>
              ) : (
                <div className="space-y-1.5">
                  <div className="h-2.5 w-24 bg-muted rounded animate-pulse" />
                  <div className="h-2 w-32 bg-muted rounded animate-pulse" />
                </div>
              )}
            </div>
            <button
              onClick={onSignOut}
              disabled={signingOut}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0 disabled:opacity-50"
              title="Sign out"
            >
              {signingOut ? <Loader2 className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [signingOut, setSigningOut]   = React.useState(false);

  // useConvexAuth is the source of truth for whether Convex has validated the token
  const { isAuthenticated, isLoading } = useConvexAuth();

  // Always call useQuery — pass "skip" when not authenticated (Rules of Hooks)
  // This prevents the Unauthenticated ConvexError during sign-in/sign-out transitions
  const profile = useQuery(
    api.users.getMyProfile,
    isAuthenticated ? {} : "skip",
  );

  const navItems =
    profile?.accountType === "admin"  ? ADMIN_NAV  :
    profile?.accountType === "driver" ? DRIVER_NAV : USER_NAV;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            /**
             * CRITICAL: use location.reload() NOT router.push().
             *
             * Per @convex-dev/better-auth docs:
             * "The current recommendation is to reload the page on sign out.
             *  For apps that redirect based on authentication, signing out is
             *  typically all that's needed as an unauth redirect will occur
             *  after reload."
             *
             * Why reload instead of router.push("/"):
             *  - router.push() keeps the React tree alive with all useQuery
             *    subscriptions still running, firing Unauthenticated errors
             *  - location.reload() tears down the entire Convex client,
             *    clearing all subscriptions and the token cache
             *  - After reload, the proxy sees no session cookie and redirects
             *    to /auth/login automatically — no manual redirect needed
             */
            window.location.href = "/";
          },
        },
      });
    } catch {
      toast.error("Sign out failed", { description: "Please try again." });
      setSigningOut(false);
    }
  };

  // Show spinner while Convex validates the token on initial load
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  const sidebarProps = {
    navItems,
    profile:       (profile ?? null) as ProfileShape,
    onSignOut:     handleSignOut,
    signingOut,
    theme,
    onToggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="hidden lg:flex lg:w-56 shrink-0">
        <SidebarInner {...sidebarProps} />
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-56 z-50">
            <SidebarInner {...sidebarProps} onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <div className="lg:hidden flex items-center gap-3 h-14 px-4 border-b border-border bg-background shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors">
            <Menu className="size-5" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <Bus className="size-4 text-primary" />
            <span className="font-black text-sm" style={{ fontFamily: "var(--font-syne)" }}>
              Transport<span className="text-primary">Me</span>
            </span>
          </Link>
        </div>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
