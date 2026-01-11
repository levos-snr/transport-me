"use client"

import type React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Calendar,
  User,
  Settings,
  BookOpen,
  Route,
  Users,
  BarChart3,
  DollarSign,
  Shield,
  FileText,
  LogOut,
  Bus,
  Heart,
  Gift,
  Menu,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { ViewSwitcher, useViewMode } from "@/components/admin/ViewSwitcher"
import { cn } from "@/lib/utils"
import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles?: ("user" | "staff" | "admin")[]
}

const userNavItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "My Bookings", href: "/dashboard/bookings", icon: Calendar },
  { title: "Saved Routes", href: "/dashboard/saved-routes", icon: Heart },
  { title: "Loyalty Points", href: "/dashboard/loyalty", icon: Gift },
  { title: "Profile", href: "/dashboard/profile", icon: User },
  { title: "Settings", href: "/dashboard/settings", icon: Settings },
]

const staffNavItems: NavItem[] = [
  { title: "Dashboard", href: "/staff", icon: LayoutDashboard, roles: ["staff", "admin"] },
  { title: "Bookings", href: "/staff/bookings", icon: BookOpen, roles: ["staff", "admin"] },
  { title: "Routes", href: "/staff/routes", icon: Route, roles: ["staff", "admin"] },
  { title: "Vehicles", href: "/staff/routes/vehicles", icon: Bus, roles: ["staff", "admin"] },
  { title: "Schedules", href: "/staff/schedules", icon: Calendar, roles: ["staff", "admin"] },
  { title: "Reports", href: "/staff/reports", icon: FileText, roles: ["staff", "admin"] },
]

const adminNavItems: NavItem[] = [
  { title: "Admin Dashboard", href: "/admin", icon: Shield, roles: ["admin"] },
  { title: "Analytics", href: "/admin/analytics", icon: BarChart3, roles: ["admin"] },
  { title: "Revenue", href: "/admin/revenue", icon: DollarSign, roles: ["admin"] },
  { title: "Staff Management", href: "/admin/staff", icon: Users, roles: ["admin"] },
  { title: "Invite Staff", href: "/admin/staff/invite", icon: Users, roles: ["admin"] },
  { title: "System Settings", href: "/admin/system", icon: Settings, roles: ["admin"] },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const { role, isAdmin, isStaff } = useAuth()
  const viewMode = useViewMode()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const getNavItems = () => {
    // If admin is viewing as user or staff, show those views instead
    if (isAdmin && viewMode === "user") {
      return userNavItems
    }

    if (isAdmin && viewMode === "staff") {
      return staffNavItems.filter((item) => !item.roles || item.roles.includes("staff") || item.roles.includes("admin"))
    }

    // Show only the sidebar items for the specific user role
    // - User: only user dashboard links
    // - Staff: only staff links (no user items)
    // - Admin: only admin links (no user or staff items)

    if (isAdmin) {
      // Admin sees only admin items
      return adminNavItems.filter((item) => !item.roles || item.roles.includes("admin"))
    } else if (isStaff) {
      // Staff sees only staff items
      return staffNavItems.filter((item) => !item.roles || item.roles.includes("staff") || item.roles.includes("admin"))
    } else {
      // User sees only user items
      return userNavItems
    }
  }

  const navItems = getNavItems()

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex h-14 sm:h-16 items-center gap-2 border-b border-sidebar-border px-4 sm:px-6">
        <Bus className="h-5 w-5 sm:h-6 sm:w-6 text-sidebar-primary flex-shrink-0" />
        <span className="text-base sm:text-lg font-bold text-sidebar-foreground truncate">Kitui Travellers</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2 sm:p-4 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          // Active link detection: exact match or sub-page
          const isExactMatch = pathname === item.href

          // Check if current path is a sub-page of this nav item
          // But exclude parent routes when we're on sibling routes
          let isSubPage = false
          if (pathname && item.href && isExactMatch === false) {
            // For dashboard routes, allow sub-pages
            if (item.href.startsWith("/dashboard")) {
              isSubPage = pathname.startsWith(item.href + "/")
            }
            // For admin routes, be more specific - only allow direct sub-routes
            else if (item.href.startsWith("/admin/")) {
              isSubPage = pathname.startsWith(item.href + "/")
            }
            // For staff routes, be more specific
            else if (item.href.startsWith("/staff/")) {
              isSubPage = pathname.startsWith(item.href + "/")
            }
            // For exact parent routes like /admin, /staff, only match exact
            else if (item.href === "/admin" || item.href === "/staff") {
              isSubPage = false // Only exact match
            }
          }

          const isActive = isExactMatch || isSubPage

          return (
            <Link key={item.href} href={item.href} onClick={() => setIsMobileOpen(false)}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start gap-2 sm:gap-3 transition-all duration-300 ease-out min-h-[44px] text-sm sm:text-base relative",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-sidebar-primary rounded-r-full transition-all duration-300" />
                )}
                <Icon
                  className={cn(
                    "h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0 transition-colors duration-300",
                    isActive && "text-sidebar-primary",
                  )}
                />
                <span className="truncate">{item.title}</span>
              </Button>
            </Link>
          )
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="border-t border-sidebar-border p-2 sm:p-4 space-y-2">
        {isAdmin && (
          <div className="mb-2">
            <ViewSwitcher />
          </div>
        )}
        <div className="flex items-center justify-between px-2">
          <span className="text-xs sm:text-sm text-sidebar-foreground/70">Theme</span>
          <ThemeToggle />
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start gap-2 sm:gap-3 text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground min-h-[44px] text-sm sm:text-base transition-all duration-300"
          onClick={() => (window.location.href = "/sign-out")}
        >
          <LogOut className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
          <span className="truncate">Sign Out</span>
        </Button>
      </div>
    </>
  )

  // Mobile Sidebar
  if (isMobile) {
    return (
      <>
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden fixed top-20 left-4 z-40 h-12 w-12 rounded-full bg-sidebar border border-sidebar-border shadow-lg min-h-[48px] min-w-[48px]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 sm:w-72 p-0 bg-sidebar border-sidebar-border">
            <div className="flex h-full flex-col">
              <SidebarContent />
            </div>
          </SheetContent>
        </Sheet>
        {/* Spacer for mobile menu button */}
        <div className="md:hidden h-0 w-0" />
      </>
    )
  }

  // Desktop Sidebar
  return (
    <div className="hidden md:flex h-screen w-56 lg:w-64 flex-col border-r border-border bg-sidebar flex-shrink-0">
      <SidebarContent />
    </div>
  )
}
