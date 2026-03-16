"use client";

/**
 * components/dashboard/shell.tsx
 *
 * FIX: Guard useQuery(api.users.getMyProfile) with useSession.
 *
 * @convex-dev/better-auth's getAuthUser THROWS (not returns null) when
 * the Convex JWT hasn't been set yet. The session is fetched async, so
 * on first render the token is missing → ConvexError: Unauthenticated.
 *
 * Solution: pass "skip" to useQuery until isPending=false AND session exists.
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bus, LayoutDashboard, Map, Ticket, Bell, User, LogOut,
  Moon, Sun, Menu, X, Users, Settings, BarChart3, Car,
  Calendar, Star, ShieldCheck, Loader2,
} from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { useSession } from "@/lib/auth-client";
import { useTheme } from "@/components/providers/theme-provider";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";

// ── Nav definitions ───────────────────────────────────────────

const USER_NAV = [
  { href: "/user/dashboard",     icon: LayoutDashboard, label: "Dashboard"     },
  { href: "/routes",             icon: Map,             label: "Browse Routes" },
  { href: "/user/bookings",      icon: Ticket,          label: "My Bookings"   },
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

type NavItem = { href: string; icon: React.ElementType; label: string };
type ProfileShape = { user: { name: string; email: string }; accountType: string } | null;

// ── Sidebar UI (pure props, no hooks except usePathname) ──────

function SidebarInner({
  navItems, profile, onClose, onSignOut, signingOut, theme, onToggleTheme,
}: {
  navItems: NavItem[];
  profile: ProfileShape;
  onClose?: () => void;
  onSignOut: () => void;
  signingOut: boolean;
  theme: string;
  onToggleTheme: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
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

      {/* Role badge */}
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

      {/* Nav links */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto space-y-0.5">
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
          return (
            <Link key={href} href={href} onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all",
                active
                  ? "bg-primary/15 text-primary font-semibold"
                  : "text-sidebar-foreground hover:bg-muted/50 hover:text-foreground",
              )}>
              <Icon className={cn("size-4 shrink-0", active && "text-primary")} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-sidebar-border shrink-0 space-y-1.5">
        <button onClick={onToggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors">
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>

        <div className="rounded-xl border border-border p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {profile ? (
                <>
                  <p className="text-xs font-semibold truncate text-foreground">{profile.user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{profile.user.email}</p>
                </>
              ) : (
                <div className="space-y-1.5">
                  <div className="h-2.5 w-24 bg-muted rounded animate-pulse" />
                  <div className="h-2 w-32 bg-muted rounded animate-pulse" />
                </div>
              )}
            </div>
            <button onClick={onSignOut} disabled={signingOut}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0 disabled:opacity-50"
              title="Sign out">
              {signingOut
                ? <Loader2 className="size-3.5 animate-spin" />
                : <LogOut className="size-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ── DashboardShell ────────────────────────────────────────────

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [signingOut, setSigningOut]   = React.useState(false);

  // ✅ Step 1: get the Better Auth session state
  const { data: session, isPending } = useSession();

  // ✅ Step 2: skip the Convex query until:
  //    - isPending is false (session check has resolved)
  //    - session exists (user is actually logged in)
  //
  // Without this guard, useQuery fires immediately on mount with no JWT,
  // and @convex-dev/better-auth's getAuthUser THROWS "Unauthenticated"
  // instead of returning null — causing an unhandled ConvexError.
  const profile = useQuery(
    api.users.getMyProfile,
    isPending || !session?.user ? "skip" : {},
  );

  const navItems =
    profile?.accountType === "admin"  ? ADMIN_NAV  :
    profile?.accountType === "driver" ? DRIVER_NAV : USER_NAV;

  const typedProfile = profile as ProfileShape;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
    } catch {
      toast.error("Sign out failed", { description: "Please try again." });
      setSigningOut(false);
    }
  };

  const sidebarProps = {
    navItems,
    profile: typedProfile,
    onSignOut: handleSignOut,
    signingOut,
    theme,
    onToggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };

  // Show a full-screen loader while the session is resolving
  // so the sidebar doesn't flash with wrong nav items
  if (isPending) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:w-56 shrink-0">
        <SidebarInner {...sidebarProps} />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-56 z-50">
            <SidebarInner {...sidebarProps} onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 h-14 px-4 border-b border-border bg-background shrink-0">
          <button onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors">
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
