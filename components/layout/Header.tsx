"use client";

import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Bus, Menu, X } from "lucide-react";
import { useState } from "react";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { NotificationBell } from "@/components/notifications/NotificationBell";

interface HeaderProps {
  showAuth?: boolean;
}

export function Header({ showAuth = true }: HeaderProps) {
  const { isSignedIn, user } = useUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="border-b bg-white sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Bus className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold">Kitui Travellers</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/routes">
              <Button variant="ghost">Routes</Button>
            </Link>
            <Link href="/about">
              <Button variant="ghost">About</Button>
            </Link>
            <Link href="/contact">
              <Button variant="ghost">Contact</Button>
            </Link>
            <Link href="/faq">
              <Button variant="ghost">FAQ</Button>
            </Link>
            <LanguageSwitcher />
            {showAuth && isSignedIn && <NotificationBell />}
            {showAuth && (
              <>
                {isSignedIn ? (
                  <>
                    <Link href="/dashboard">
                      <Button variant="outline">Dashboard</Button>
                    </Link>
                    <Button variant="ghost" onClick={() => window.location.href = "/sign-out"}>
                      Sign Out
                    </Button>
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
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 space-y-2 pb-4">
            <Link href="/routes" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">Routes</Button>
            </Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">About</Button>
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">Contact</Button>
            </Link>
            <Link href="/faq" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start">FAQ</Button>
            </Link>
            {showAuth && isSignedIn && (
              <>
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">Dashboard</Button>
                </Link>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => window.location.href = "/sign-out"}
                >
                  Sign Out
                </Button>
              </>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}

