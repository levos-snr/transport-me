"use client";

import Link from "next/link";
import { Bus, Menu, X, Moon, Sun } from "lucide-react";
import React from "react";
import { useTheme } from "@/components/providers/theme-provider";
import { authClient } from "@/lib/auth-client";

export function Navbar() {
  const [open, setOpen] = React.useState(false);
  const { theme, setTheme } = useTheme();
  const { data: session } = authClient.useSession();

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
      <nav className="max-w-7xl mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-primary-foreground">
            <Bus className="size-4" />
          </div>
          <span
            className="font-black text-base"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            Transport<span className="text-primary">Me</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6 text-sm">
          <Link
            href="/routes"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Routes
          </Link>
          <Link
            href="/about"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Contact
          </Link>
        </div>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-3">
          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>

          {session ? (
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/signup"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Sign Up Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-border bg-background px-6 py-4 space-y-2">
          <Link href="/routes" className="block py-2 text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>Routes</Link>
          <Link href="/about" className="block py-2 text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>About</Link>
          <Link href="/contact" className="block py-2 text-sm text-muted-foreground hover:text-foreground" onClick={() => setOpen(false)}>Contact</Link>
          <div className="pt-2 border-t border-border space-y-2">
            {session ? (
              <Link href="/dashboard" className="block w-full text-center py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium" onClick={() => setOpen(false)}>Dashboard</Link>
            ) : (
              <>
                <Link href="/auth/login" className="block py-2 text-sm text-center text-muted-foreground" onClick={() => setOpen(false)}>Sign In</Link>
                <Link href="/auth/signup" className="block w-full text-center py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium" onClick={() => setOpen(false)}>Sign Up Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
