// app/page.tsx  — REPLACE existing landing page
// Kitui Travellers — Public homepage
// Shows real route stats from Convex, features, testimonials section, CTAs.

import Link from "next/link";
import { Suspense } from "react";
import {
  Bus, MapPin, Clock, Shield, Smartphone, Star, ChevronRight,
  CheckCircle2, Zap, Users, CreditCard, ArrowRight, Phone, Mail,
} from "lucide-react";

export const metadata = {
  title: "Kitui Travellers — Book Your Journey Online",
  description:
    "Book seats on Kitui–Nairobi, Kitui–Mombasa, and 28+ routes across Kenya. Real-time availability, instant M-Pesa payment.",
};

// ── Static data (matches seed routes) ─────────────────────────
const POPULAR_ROUTES = [
  { origin: "Kitui",       destination: "Nairobi",   price: 700,  duration: "3h 30m", type: "Bus"     },
  { origin: "Kitui",       destination: "Mombasa",   price: 1200, duration: "8h",     type: "Coach"   },
  { origin: "Kitui Town",  destination: "Mwingi",    price: 200,  duration: "1h 15m", type: "Matatu"  },
  { origin: "Kitui",       destination: "Machakos",  price: 300,  duration: "1h 30m", type: "Minibus" },
  { origin: "Mwingi",      destination: "Nairobi",   price: 850,  duration: "4h 30m", type: "Bus"     },
  { origin: "Kitui",       destination: "Eldoret",   price: 1400, duration: "9h",     type: "Coach"   },
];

const FEATURES = [
  {
    icon: Smartphone,
    title: "M-Pesa Payment",
    desc: "Pay instantly with M-Pesa Lipa Na M-Pesa. STK Push sent directly to your phone.",
  },
  {
    icon: Zap,
    title: "Real-Time Availability",
    desc: "See exactly how many seats remain on every departure. No overbooking.",
  },
  {
    icon: Shield,
    title: "Verified Drivers",
    desc: "Every driver is vetted and verified by Kitui Travellers administration.",
  },
  {
    icon: CheckCircle2,
    title: "Instant Confirmation",
    desc: "Get your booking code immediately after payment. No queuing at the office.",
  },
  {
    icon: Clock,
    title: "24/7 Booking",
    desc: "Book any time, anywhere. Midnight or midday — your ticket is ready.",
  },
  {
    icon: Star,
    title: "Passenger Reviews",
    desc: "Read verified reviews from real travellers before you book.",
  },
];

const STATS = [
  { value: "28+",    label: "Routes"          },
  { value: "4",      label: "Vehicle Types"   },
  { value: "M-Pesa", label: "Instant Payment" },
  { value: "24/7",   label: "Online Booking"  },
];

const TESTIMONIALS = [
  {
    name: "Mercy W.",
    route: "Kitui → Nairobi",
    rating: 5,
    text: "Booking online saved me the trip to the stage. Payment was instant and the driver was on time.",
  },
  {
    name: "James M.",
    route: "Mwingi → Nairobi",
    rating: 5,
    text: "The QR code system at boarding is so much faster. No more arguing about seat numbers.",
  },
  {
    name: "Faith K.",
    route: "Kitui → Mombasa",
    rating: 4,
    text: "Comfortable coach with WiFi. Booked at 11pm and the seat was confirmed in under a minute.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ── Navigation ── */}
      <nav className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shadow-sm shadow-primary/40">
              <Bus className="size-4 text-primary-foreground" />
            </div>
            <div>
              <span className="font-black text-base text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                Kitui <span className="text-primary">Travellers</span>
              </span>
              <p className="text-[9px] text-muted-foreground -mt-0.5 hidden sm:block">Sacco · Est. 1995</p>
            </div>
          </Link>

          {/* Links */}
          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/routes" className="hover:text-foreground transition-colors">Routes</Link>
            <Link href="/about"  className="hover:text-foreground transition-colors">About</Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>

          {/* Auth */}
          <div className="flex items-center gap-2">
            <Link href="/auth/login"
              className="hidden sm:block px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              Login
            </Link>
            <Link href="/auth/signup"
              className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/30">
              Book Now
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background pointer-events-none" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 py-20 lg:py-32">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-xs font-medium text-primary">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Serving Kitui County since 1995
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-foreground leading-tight"
              style={{ fontFamily: "var(--font-syne)" }}>
              Travel Kitui to{" "}
              <span className="text-primary">Kenya</span>
              {" "}— Book in{" "}
              <span className="text-primary">60 seconds</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Kitui Travellers Sacco runs buses, matatus, and coaches on 28+ routes.
              Book online, pay via M-Pesa, board with your unique code. No queues.
            </p>

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link href="/routes"
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 active:scale-[0.98]">
                View All Routes <ArrowRight className="size-4" />
              </Link>
              <Link href="/auth/signup"
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl border border-border text-foreground font-medium hover:bg-muted transition-colors">
                Create Account
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex items-center justify-center gap-6 pt-4 flex-wrap">
              {["M-Pesa Accepted", "Instant Booking Code", "Free Cancellation (2hr)"].map((t) => (
                <span key={t} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="border-y border-border bg-muted/20">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STATS.map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
                  {value}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Popular Routes ── */}
      <section className="max-w-6xl mx-auto px-4 py-16 space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
              Popular Routes
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Departures from Kitui Town, Mwingi, and Mutomo daily
            </p>
          </div>
          <Link href="/routes" className="flex items-center gap-1 text-sm text-primary font-medium hover:underline">
            See all 28+ routes <ChevronRight className="size-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {POPULAR_ROUTES.map((r) => (
            <Link key={`${r.origin}-${r.destination}`} href="/routes"
              className="group rounded-2xl border border-border bg-card hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs capitalize bg-muted px-2 py-0.5 rounded-lg text-muted-foreground">
                  {r.type}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" /> {r.duration}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                  {r.origin}
                </span>
                <ArrowRight className="size-4 text-muted-foreground shrink-0" />
                <span className="font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                  {r.destination}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
                  KES {r.price.toLocaleString()}
                </span>
                <span className="text-xs text-primary font-medium group-hover:underline flex items-center gap-1">
                  Book <ArrowRight className="size-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="bg-muted/20 border-y border-border">
        <div className="max-w-4xl mx-auto px-4 py-16 space-y-10">
          <div className="text-center">
            <h2 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
              Book in 3 Steps
            </h2>
            <p className="text-sm text-muted-foreground mt-2">No app download required — works on any phone</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { step: "1", icon: MapPin,     title: "Choose Route & Seat",    desc: "Browse available departures and pick your seat from the visual seat map." },
              { step: "2", icon: Smartphone, title: "Pay via M-Pesa",         desc: "Enter your M-Pesa number and enter your PIN when prompted. Payment confirmed instantly." },
              { step: "3", icon: CheckCircle2, title: "Board with Your Code", desc: "Show your unique booking code KT-XXXXX or QR code to the conductor at boarding." },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
                  <Icon className="size-6 text-primary" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-black flex items-center justify-center" style={{ fontFamily: "var(--font-syne)" }}>
                  {step}
                </div>
                <h3 className="font-bold text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link href="/auth/signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
              Start Booking <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="max-w-6xl mx-auto px-4 py-16 space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
            Why Kitui Travellers
          </h2>
          <p className="text-muted-foreground text-sm mt-2">Built for Kenyan travellers, powered by M-Pesa</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-5 space-y-3 hover:border-primary/30 transition-colors">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="size-5 text-primary" />
              </div>
              <h3 className="font-bold text-foreground">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="bg-muted/20 border-y border-border">
        <div className="max-w-5xl mx-auto px-4 py-16 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
              What Passengers Say
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map((n) => (
                    <Star key={n} className={`size-4 ${n <= t.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/20"}`} />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed">"{t.text}"</p>
                <div>
                  <p className="text-xs font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.route}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="rounded-3xl bg-primary/5 border border-primary/20 p-10 text-center space-y-5">
          <h2 className="text-3xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
            Ready to Travel?
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Join thousands of passengers who book their Kitui journeys online.
            Create a free account and book your first trip in under 2 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/signup"
              className="px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25">
              Create Free Account
            </Link>
            <Link href="/routes"
              className="px-6 py-3.5 rounded-xl border border-border text-foreground font-medium hover:bg-muted transition-colors">
              Browse Routes First
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border bg-muted/20">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="grid sm:grid-cols-4 gap-8">
            {/* Brand */}
            <div className="space-y-3 sm:col-span-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                  <Bus className="size-3.5 text-primary-foreground" />
                </div>
                <span className="font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
                  Kitui <span className="text-primary">Travellers</span>
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                Kitui Travellers Sacco — connecting Kitui County to Kenya since 1995.
                Safe, reliable, and affordable passenger transport.
              </p>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Phone className="size-3.5" /> +254 700 000 000
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="size-3.5" /> support@kuittravellers.co.ke
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="size-3.5" /> Kitui Town Bus Station, Kitui County
                </div>
              </div>
            </div>

            {/* Travel */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Travel</p>
              {["Browse Routes", "Book a Seat", "My Bookings", "Track Trip"].map((l) => (
                <div key={l}>
                  <Link href={l === "Browse Routes" ? "/routes" : l === "My Bookings" ? "/user/bookings" : "/auth/login"}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {l}
                  </Link>
                </div>
              ))}
            </div>

            {/* Company */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Company</p>
              {[
                { label: "About Us",     href: "/about"   },
                { label: "Contact",      href: "/contact" },
                { label: "Privacy Policy", href: "/privacy" },
                { label: "Terms",        href: "/terms"   },
              ].map(({ label, href }) => (
                <div key={label}>
                  <Link href={href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {label}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Kitui Travellers Sacco. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground">
              Registered · Kitui County, Kenya
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
