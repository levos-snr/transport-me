"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Bus, Menu, X, Shield, Users, User, LogOut, Settings, LayoutDashboard, Heart, Gift, ChevronRight, Home } from "lucide-react";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useAuth } from "@/hooks/useAuth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface HeaderProps {
  showAuth?: boolean;
}

function HeaderContent({ showAuth = true }: HeaderProps) {
  const { isSignedIn, user } = useUser();
  const { isAdmin, isStaff, userProfile } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Determine if we're on a dashboard page (hide header nav links on dashboard)
  const isDashboardPage = pathname?.startsWith("/dashboard") || 
                          pathname?.startsWith("/admin") || 
                          pathname?.startsWith("/staff");
  
  // Get user initials for avatar
  const userInitials = user?.firstName?.[0] || user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() || "U";
  const userName = user?.firstName || user?.emailAddresses?.[0]?.emailAddress || "User";

  // Generate breadcrumbs
  const getBreadcrumbs = () => {
    if (!pathname) return [];
    const segments = pathname.split("/").filter(Boolean);
    const breadcrumbs = [{ label: "Home", href: "/" }];
    
    // Map common segments to better labels
    const labelMap: Record<string, string> = {
      "dashboard": "Dashboard",
      "bookings": "My Bookings",
      "profile": "Profile",
      "settings": "Settings",
      "saved-routes": "Saved Routes",
      "loyalty": "Loyalty Points",
      "admin": "Admin",
      "staff": "Staff",
      "routes": "Routes",
      "vehicles": "Vehicles",
      "schedules": "Schedules",
      "reports": "Reports",
      "analytics": "Analytics",
      "revenue": "Revenue",
      "system": "System Settings",
    };
    
    let currentPath = "";
    segments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      // Skip numeric IDs and common params
      if (!/^\d+$/.test(segment) && !["edit", "receipt", "invite"].includes(segment)) {
        const label = labelMap[segment] || segment
          .split("-")
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
        breadcrumbs.push({ label, href: currentPath });
      }
    });
    
    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs();
  const showBreadcrumbs = isDashboardPage && breadcrumbs.length > 1;

  return (
    <header className="border-b border-border bg-card sticky top-0 z-50 backdrop-blur-sm bg-opacity-95">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
            <Link href="/" className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Bus className="h-5 w-5 sm:h-6 sm:w-6 text-primary flex-shrink-0" />
              <span className="text-base sm:text-lg lg:text-xl font-bold text-foreground truncate">
                Kitui Travellers
              </span>
            </Link>
            
            {/* Breadcrumbs for dashboard pages */}
            {showBreadcrumbs && (
              <div className="hidden lg:flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground overflow-x-auto">
                {breadcrumbs.map((crumb, index) => (
                  <div key={crumb.href} className="flex items-center gap-1.5 flex-shrink-0">
                    {index > 0 && <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />}
                    {index === breadcrumbs.length - 1 ? (
                      <span className="text-foreground font-medium whitespace-nowrap">{crumb.label}</span>
                    ) : (
                      <Link 
                        href={crumb.href} 
                        className="hover:text-foreground transition-colors whitespace-nowrap"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4 flex-shrink-0">
            {!isDashboardPage && (
              <>
                <Link href="/routes">
                  <Button 
                    variant="ghost" 
                    className={cn(pathname === "/routes" && "bg-accent")}
                  >
                    Routes
                  </Button>
                </Link>
                <Link href="/about">
                  <Button 
                    variant="ghost"
                    className={cn(pathname === "/about" && "bg-accent")}
                  >
                    About
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button 
                    variant="ghost"
                    className={cn(pathname === "/contact" && "bg-accent")}
                  >
                    Contact
                  </Button>
                </Link>
                <Link href="/faq">
                  <Button 
                    variant="ghost"
                    className={cn(pathname === "/faq" && "bg-accent")}
                  >
                    FAQ
                  </Button>
                </Link>
              </>
            )}
            <LanguageSwitcher />
            {showAuth && isSignedIn && <NotificationBell />}
            {showAuth && (
              <>
                {isSignedIn ? (
                  <>
                    {/* Dashboard link when not on dashboard */}
                    {!isDashboardPage && (
                      <Link href="/dashboard">
                        <Button variant="outline" size="sm">
                          <LayoutDashboard className="h-4 w-4 mr-2" />
                          Dashboard
                        </Button>
                      </Link>
                    )}
                    {isAdmin && !isDashboardPage && (
                      <Link href="/admin">
                        <Button variant="outline" size="sm">
                          <Shield className="h-4 w-4 mr-2" />
                          Admin
                        </Button>
                      </Link>
                    )}
                    {isStaff && !isDashboardPage && (
                      <Link href="/staff">
                        <Button variant="outline" size="sm">
                          <Users className="h-4 w-4 mr-2" />
                          Staff
                        </Button>
                      </Link>
                    )}
                    {/* User Profile Dropdown */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full p-0">
                          <Avatar className="h-9 w-9 sm:h-10 sm:w-10">
                            <AvatarImage 
                              src={user?.imageUrl} 
                              alt={userName}
                              className="object-cover"
                            />
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {userInitials}
                            </AvatarFallback>
                          </Avatar>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56" align="end" forceMount>
                        <DropdownMenuLabel className="font-normal">
                          <div className="flex flex-col space-y-1">
                            <p className="text-sm font-medium leading-none">{userName}</p>
                            <p className="text-xs leading-none text-muted-foreground">
                              {user?.emailAddresses?.[0]?.emailAddress}
                            </p>
                          </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard" className="flex items-center cursor-pointer">
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Dashboard
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard/profile" className="flex items-center cursor-pointer">
                            <User className="mr-2 h-4 w-4" />
                            Profile
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard/saved-routes" className="flex items-center cursor-pointer">
                            <Heart className="mr-2 h-4 w-4" />
                            Saved Routes
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard/loyalty" className="flex items-center cursor-pointer">
                            <Gift className="mr-2 h-4 w-4" />
                            Loyalty Points
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/dashboard/settings" className="flex items-center cursor-pointer">
                            <Settings className="mr-2 h-4 w-4" />
                            Settings
                          </Link>
                        </DropdownMenuItem>
                        {(isAdmin || isStaff) && (
                          <>
                            <DropdownMenuSeparator />
                            {isAdmin && (
                              <DropdownMenuItem asChild>
                                <Link href="/admin" className="flex items-center cursor-pointer">
                                  <Shield className="mr-2 h-4 w-4" />
                                  Admin Dashboard
                                </Link>
                              </DropdownMenuItem>
                            )}
                            {isStaff && (
                              <DropdownMenuItem asChild>
                                <Link href="/staff" className="flex items-center cursor-pointer">
                                  <Users className="mr-2 h-4 w-4" />
                                  Staff Dashboard
                                </Link>
                              </DropdownMenuItem>
                            )}
                          </>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/sign-out" className="text-destructive focus:text-destructive cursor-pointer">
                            <LogOut className="mr-2 h-4 w-4" />
                            Sign Out
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                ) : (
                  <>
                    <Link href="/sign-in">
                      <Button variant="outline">Sign In</Button>
                    </Link>
                    <Link href="/sign-up">
                      <Button>Sign Up</Button>
                    </Link>
                  </>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-md hover:bg-accent transition-colors flex-shrink-0"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 space-y-2 pb-4 border-t border-border pt-4">
            {!isDashboardPage && (
              <>
                <Link href="/routes" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start min-h-[44px]">Routes</Button>
                </Link>
                <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start min-h-[44px]">About</Button>
                </Link>
                <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start min-h-[44px]">Contact</Button>
                </Link>
                <Link href="/faq" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start min-h-[44px]">FAQ</Button>
                </Link>
              </>
            )}
            {showAuth && isSignedIn && (
              <>
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-start min-h-[44px]">
                    <LayoutDashboard className="h-4 w-4 mr-2" />
                    Dashboard
                  </Button>
                </Link>
                <Link href="/dashboard/profile" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start min-h-[44px]">
                    <User className="h-4 w-4 mr-2" />
                    Profile
                  </Button>
                </Link>
                <Link href="/dashboard/saved-routes" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start min-h-[44px]">
                    <Heart className="h-4 w-4 mr-2" />
                    Saved Routes
                  </Button>
                </Link>
                <Link href="/dashboard/loyalty" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start min-h-[44px]">
                    <Gift className="h-4 w-4 mr-2" />
                    Loyalty Points
                  </Button>
                </Link>
                {isAdmin && (
                  <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full justify-start min-h-[44px]">
                      <Shield className="h-4 w-4 mr-2" />
                      Admin Dashboard
                    </Button>
                  </Link>
                )}
                {isStaff && (
                  <Link href="/staff" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full justify-start min-h-[44px]">
                      <Users className="h-4 w-4 mr-2" />
                      Staff Dashboard
                    </Button>
                  </Link>
                )}
                <Link href="/sign-out" className="w-full">
                  <Button variant="ghost" className="w-full min-h-[44px]">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </Link>
              </>
            )}
            {showAuth && !isSignedIn && (
              <>
                <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full min-h-[44px]">Sign In</Button>
                </Link>
                <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full min-h-[44px]">Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}

export function Header({ showAuth = true }: HeaderProps) {
  return <HeaderContent showAuth={showAuth} />;
}
