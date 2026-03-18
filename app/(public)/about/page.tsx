// ── app/(public)/about/page.tsx ───────────────────────────────
// Copy this file to: app/(public)/about/page.tsx
// Also works at: app/about/page.tsx if you don't have a (public) group

import Link from "next/link";
import { Bus, MapPin, Phone, Mail, Shield, Users, Star } from "lucide-react";

export const metadata = {
  title: "About Us | Kitui Travellers",
  description: "Kitui Travellers — Connecting Kitui to Kenya since 1995",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md px-4 h-14 flex items-center justify-between max-w-5xl mx-auto">
        <Link href="/" className="font-black text-primary text-lg" style={{ fontFamily: "var(--font-syne)" }}>
          Kitui Travellers
        </Link>
        <Link href="/auth/login" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90">
          Book Now
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-12">
        {/* Hero */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
            About Kitui Travellers
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Connecting Kitui County to major towns across Kenya with safe, reliable, and affordable
            passenger transport services.
          </p>
        </div>

        {/* Mission */}
        <div className="rounded-2xl border border-border bg-card p-8">
          <h2 className="text-xl font-black text-foreground mb-3" style={{ fontFamily: "var(--font-syne)" }}>Our Mission</h2>
          <p className="text-muted-foreground leading-relaxed">
            Kitui Travellers Sacco exists to provide safe, efficient, and dignified passenger
            transport services. We are committed to reducing travel time, eliminating overbooking,
            and making booking accessible from anywhere — 24 hours a day, 7 days a week.
          </p>
        </div>

        {/* Features */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { icon: Shield, title: "Safe Travel",       desc: "Verified drivers, insured vehicles, and real-time trip tracking" },
            { icon: Users,  title: "Passenger First",   desc: "Online booking, instant confirmation, and dedicated customer support" },
            { icon: Star,   title: "Trusted Service",   desc: "Thousands of happy passengers served across Kitui and Nairobi routes" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <Icon className="size-6 text-primary" />
              <p className="font-bold text-foreground">{title}</p>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>

        {/* Routes served */}
        <div>
          <h2 className="text-xl font-black text-foreground mb-4" style={{ fontFamily: "var(--font-syne)" }}>Routes We Serve</h2>
          <div className="grid sm:grid-cols-2 gap-2">
            {[
              "Kitui → Nairobi", "Kitui → Mombasa", "Kitui → Machakos",
              "Kitui → Mwingi",  "Kitui → Mutomo",  "Kitui → Migwani",
            ].map((route) => (
              <div key={route} className="flex items-center gap-2 p-3 rounded-xl border border-border bg-card text-sm">
                <MapPin className="size-3.5 text-primary shrink-0" />
                <span className="text-foreground">{route}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div className="rounded-2xl border border-border bg-card p-8 space-y-4">
          <h2 className="text-xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Contact Us</h2>
          <div className="space-y-3">
            {[
              { icon: MapPin, text: "Kitui Town, Kitui County, Kenya" },
              { icon: Phone,  text: "+254 700 000 000" },
              { icon: Mail,   text: "support@kuittravellers.co.ke" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-muted-foreground">
                <Icon className="size-4 text-primary shrink-0" /> {text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
