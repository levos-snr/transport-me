import Link from "next/link";
import {
  ArrowRight, Bus, MapPin, Clock, Shield, Star,
  Zap, Users, ChevronRight, Wifi, Wind, Power,
} from "lucide-react";
import { Navbar } from "@/components/landing/navbar";

// ── Static data ───────────────────────────────────────────────

const STATS = [
  { value: "29+",   label: "Active Routes"    },
  { value: "50K+",  label: "Passengers Moved" },
  { value: "98%",   label: "On-Time Rate"     },
  { value: "4.8★",  label: "Average Rating"   },
];

const FEATURES = [
  {
    icon: Zap,
    title: "Instant Booking",
    desc: "Book your seat in under 60 seconds. Receive a unique booking code KT-XXXXX and QR ticket instantly.",
    color: "text-amber-400",
    bg: "bg-amber-400/10",
  },
  {
    icon: MapPin,
    title: "Live Seat Availability",
    desc: "Real-time updates prevent overbooking. See exactly how many seats remain on any route.",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  {
    icon: Shield,
    title: "Safe & Verified",
    desc: "All vehicles are licensed. Drivers are background-checked and rated by travellers.",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
  },
  {
    icon: Clock,
    title: "Trip Reminders",
    desc: "Automatic notifications before your departure. Never miss your bus again.",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
  },
];

const POPULAR_ROUTES = [
  {
    id: 1,
    from: "Kitui",
    to: "Nairobi",
    duration: "3h 30m",
    price: 700,
    seats: 18,
    type: "Bus",
    amenities: ["ac"],
    rating: 4.8,
  },
  {
    id: 2,
    from: "Kitui",
    to: "Mombasa",
    duration: "8h 00m",
    price: 1200,
    seats: 12,
    type: "Coach",
    amenities: ["ac", "wifi", "charging"],
    rating: 4.7,
  },
  {
    id: 3,
    from: "Kitui Town",
    to: "Mwingi",
    duration: "1h 15m",
    price: 200,
    seats: 8,
    type: "Matatu",
    amenities: [],
    rating: 4.5,
  },
  {
    id: 4,
    from: "Mwingi",
    to: "Nairobi",
    duration: "4h 30m",
    price: 850,
    seats: 22,
    type: "Bus",
    amenities: ["ac"],
    rating: 4.6,
  },
];

const STEPS = [
  {
    step: "01",
    title: "Choose Your Route",
    desc: "Browse routes by origin, destination, vehicle type, price, and amenities.",
  },
  {
    step: "02",
    title: "Select & Book",
    desc: "Pick your schedule, choose seats, add passengers, and apply promo codes.",
  },
  {
    step: "03",
    title: "Pay via M-Pesa",
    desc: "Complete payment with Lipa Na M-Pesa. Receive your QR-coded booking code instantly.",
  },
];

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  wifi:     <Wifi  className="size-3" />,
  ac:       <Wind  className="size-3" />,
  charging: <Power className="size-3" />,
};

// ── Page ──────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navbar already handles auth state via authClient.useSession() */}
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Gradient orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary/20 blur-3xl opacity-60 animate-float" />
          <div
            className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-blue-500/15 blur-3xl opacity-50 animate-float"
            style={{ animationDelay: "1.5s" }}
          />
          <div
            className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full bg-primary/10 blur-3xl opacity-40 animate-float"
            style={{ animationDelay: "3s" }}
          />
        </div>

        {/* Grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-16 items-center py-20">
          {/* Left */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-mono uppercase tracking-widest">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" />
              Kitui &amp; Eastern Kenya Routes
            </div>

            <h1
              className="text-5xl sm:text-6xl lg:text-7xl font-black leading-[0.95] tracking-tight"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              Your Journey,
              <br />
              <span className="text-primary">Our Priority</span>
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
              Book bus, matatu, and coach tickets across Kitui and Eastern Kenya
              in seconds. Live seat availability, instant QR tickets, and M-Pesa payment.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/routes"
                className="group inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all duration-200 hover:gap-3 shadow-lg shadow-primary/20"
              >
                Browse Routes
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 px-6 py-3 border border-border rounded-xl text-sm font-medium hover:bg-muted transition-colors"
              >
                <Users className="size-4" />
                Join Free
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 pt-2">
              {STATS.map((s) => (
                <div key={s.label}>
                  <p
                    className="text-2xl font-black text-primary"
                    style={{ fontFamily: "var(--font-syne)" }}
                  >
                    {s.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right – Route card mockup */}
          <div className="hidden lg:flex items-center justify-center relative">
            <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 400 400">
              <circle cx="80"  cy="200" r="8" fill="#F97316" />
              <circle cx="320" cy="200" r="8" fill="#F97316" />
              <path
                d="M 88 200 Q 200 120 312 200"
                stroke="#F97316" strokeWidth="2" fill="none"
                strokeDasharray="300" strokeDashoffset="300"
                className="animate-route-dash"
              />
              <circle cx="200" cy="148" r="5" fill="#3B82F6" />
            </svg>

            <div className="relative w-[340px]">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                    Upcoming Trip
                  </span>
                  <span className="text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                    Confirmed
                  </span>
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-center">
                    <p className="text-lg font-bold">KTI</p>
                    <p className="text-xs text-muted-foreground">Kitui</p>
                  </div>
                  <div className="flex-1 flex items-center gap-1">
                    <div className="flex-1 h-px bg-border" />
                    <Bus className="size-4 text-primary" />
                    <div className="flex-1 h-px bg-border" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold">NBI</p>
                    <p className="text-xs text-muted-foreground">Nairobi</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center border-t border-border pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Departs</p>
                    <p className="text-sm font-semibold">06:00 AM</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="text-sm font-semibold">3h 30m</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Seat</p>
                    <p className="text-sm font-semibold text-primary">07B</p>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                  {/* Updated to KT- prefix (Kitui Travellers) */}
                  <div className="font-mono text-xs tracking-widest text-muted-foreground">
                    KT-K9X2F
                  </div>
                  <div className="grid grid-cols-3 gap-0.5">
                    {Array.from({ length: 9 }).map((_, i) => (
                      <div key={i} className="size-2 bg-foreground/80 rounded-sm" />
                    ))}
                  </div>
                </div>
              </div>

              <div
                className="absolute -top-4 -right-4 bg-primary text-primary-foreground rounded-xl px-3 py-2 shadow-lg animate-float"
                style={{ animationDelay: "0.8s" }}
              >
                <p className="text-xs font-bold">KES 700</p>
                <p className="text-xs opacity-80">Bus · 1 seat</p>
              </div>

              <div
                className="absolute -bottom-8 left-4 bg-card border border-border rounded-xl px-4 py-2.5 shadow-lg animate-float"
                style={{ animationDelay: "2s" }}
              >
                <div className="flex items-center gap-2">
                  <Star className="size-3.5 text-amber-400 fill-amber-400" />
                  <span className="text-sm font-semibold">4.8</span>
                  <span className="text-xs text-muted-foreground">· Kitui Express</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
          <span className="text-xs text-muted-foreground font-mono">scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-muted-foreground to-transparent" />
        </div>
      </section>

      {/* ── POPULAR ROUTES ───────────────────────────────────── */}
      <section className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs text-primary font-mono uppercase tracking-widest mb-2">
              Most Booked
            </p>
            <h2
              className="text-3xl sm:text-4xl font-black"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              Popular Routes
            </h2>
          </div>
          <Link
            href="/routes"
            className="hidden sm:flex items-center gap-1 text-sm text-primary hover:underline"
          >
            View all routes <ChevronRight className="size-4" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {POPULAR_ROUTES.map((route) => (
            <Link
              key={route.id}
              href={`/routes?from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`}
              className="group relative rounded-2xl border border-border bg-card p-5 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-muted-foreground font-mono mb-1">{route.type}</p>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{route.from}</span>
                    <ArrowRight className="size-3 text-primary" />
                    <span className="font-bold text-sm">{route.to}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <Star className="size-3 text-amber-400 fill-amber-400" />
                  {route.rating}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="size-3" />
                  {route.duration}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="size-3" />
                  {route.seats} seats available
                </div>
              </div>

              <div className="flex gap-1.5 mb-4 min-h-[22px]">
                {route.amenities.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted rounded-lg px-1.5 py-0.5"
                  >
                    {AMENITY_ICONS[a]}
                    {a}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-black text-primary">
                    KES {route.price.toLocaleString()}
                  </span>
                  <span className="text-xs text-muted-foreground"> /seat</span>
                </div>
                <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
              </div>

              {route.seats <= 5 && (
                <div className="absolute top-3 right-3 text-xs bg-amber-400/20 text-amber-400 px-2 py-0.5 rounded-full">
                  Only {route.seats} left
                </div>
              )}
            </Link>
          ))}
        </div>

        <div className="sm:hidden mt-6 text-center">
          <Link href="/routes" className="text-sm text-primary hover:underline">
            View all routes →
          </Link>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────── */}
      <section className="py-24 bg-muted/30 border-y border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-16">
            <p className="text-xs text-primary font-mono uppercase tracking-widest mb-2">
              Simple Process
            </p>
            <h2
              className="text-3xl sm:text-4xl font-black"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              Travel in 3 Steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-[16.67%] right-[16.67%] h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            {STEPS.map((step) => (
              <div key={step.step} className="relative text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-6 relative z-10">
                  <span
                    className="text-2xl font-black text-primary"
                    style={{ fontFamily: "var(--font-syne)" }}
                  >
                    {step.step}
                  </span>
                </div>
                <h3 className="font-bold text-lg mb-3">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────── */}
      <section className="py-24 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-xs text-primary font-mono uppercase tracking-widest mb-2">
            Why Kitui Travellers
          </p>
          <h2
            className="text-3xl sm:text-4xl font-black"
            style={{ fontFamily: "var(--font-syne)" }}
          >
            Built for Kenyan Travellers
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
            <div
              key={title}
              className="rounded-2xl border border-border bg-card p-6 hover:border-primary/30 transition-colors"
            >
              <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${bg} mb-4`}>
                <Icon className={`size-5 ${color}`} />
              </div>
              <h3 className="font-semibold mb-2 text-foreground">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-24 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto text-center relative">
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full" />
          <div className="relative border border-primary/20 rounded-2xl p-12 bg-card">
            <p className="text-xs text-primary font-mono uppercase tracking-widest mb-4">
              Get Started Today
            </p>
            <h2
              className="text-3xl sm:text-5xl font-black mb-6"
              style={{ fontFamily: "var(--font-syne)" }}
            >
              Ready to Travel
              <br />
              <span className="text-primary">Smarter?</span>
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              Join thousands of Kenyan travellers who book with Kitui Travellers.
              Free to sign up — no hidden fees.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/auth/signup"
                className="group inline-flex items-center gap-2 px-8 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/20"
              >
                Create Free Account
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/routes"
                className="inline-flex items-center gap-2 px-8 py-3.5 border border-border rounded-xl font-medium text-sm hover:bg-muted transition-colors"
              >
                Browse Routes
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer className="border-t border-border py-12 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                  <Bus className="size-3.5 text-primary-foreground" />
                </div>
                <span className="font-black text-lg" style={{ fontFamily: "var(--font-syne)" }}>
                  Kitui <span className="text-primary">Travellers</span>
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                Kitui Travellers Sacco — Kitui &amp; Eastern Kenya&apos;s most reliable
                online transport booking platform.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-16 gap-y-2 text-sm">
              <Link href="/routes"      className="text-muted-foreground hover:text-foreground transition-colors">Routes</Link>
              <Link href="/about"       className="text-muted-foreground hover:text-foreground transition-colors">About</Link>
              <Link href="/auth/login"  className="text-muted-foreground hover:text-foreground transition-colors">Sign In</Link>
              <Link href="/contact"     className="text-muted-foreground hover:text-foreground transition-colors">Contact</Link>
              <Link href="/auth/signup" className="text-muted-foreground hover:text-foreground transition-colors">Sign Up</Link>
              <Link href="/privacy"     className="text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
            </div>
          </div>
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground font-mono">
              © {new Date().getFullYear()} Kitui Travellers Sacco. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground font-mono">
              Built for Kenyan travellers 🇰🇪
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
