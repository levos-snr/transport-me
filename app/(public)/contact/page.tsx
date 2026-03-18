// app/(public)/contact/page.tsx
import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export const metadata = {
  title: "Contact Us | Kitui Travellers",
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md px-4 h-14 flex items-center justify-between max-w-3xl mx-auto">
        <Link href="/" className="font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>Kitui Travellers</Link>
        <Link href="/auth/login" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90">Book Now</Link>
      </nav>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Contact Us</h1>
          <p className="text-muted-foreground mt-2">We're here to help with your bookings and travel needs.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { icon: Phone, title: "Phone",    value: "+254 700 000 000",                    sub: "Mon–Sun, 6am–10pm" },
            { icon: Mail,  title: "Email",    value: "support@kuittravellers.co.ke",        sub: "Reply within 24 hours" },
            { icon: MapPin,title: "Office",   value: "Kitui Town Bus Station, Kitui County", sub: "Mon–Sat, 7am–7pm" },
            { icon: Clock, title: "Hours",    value: "Daily 6:00 AM – 10:00 PM",            sub: "Including weekends & holidays" },
          ].map(({ icon: Icon, title, value, sub }) => (
            <div key={title} className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Icon className="size-5 text-primary" />
              </div>
              <p className="font-bold text-foreground">{title}</p>
              <p className="text-sm text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{sub}</p>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-bold text-foreground mb-4">For Booking Issues</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            If you have a problem with a booking, please have your booking code ready (format: <span className="font-mono text-primary">KT-XXXXX</span>).
            Contact us via phone or email and we'll resolve it promptly.
          </p>
          <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
            For M-Pesa payment disputes, we may ask for the M-Pesa receipt number from your transaction message.
          </p>
          <div className="mt-4 pt-4 border-t border-border">
            <Link href="/user/bookings" className="text-sm text-primary hover:underline">→ View my bookings</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
