// ── SAVE AS: app/(public)/terms/page.tsx ─────────────────────

import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Kitui Travellers",
};

export default function TermsPage() {
  const sections = [
    {
      title: "1. Booking and Payment",
      body: `Bookings are confirmed only after successful M-Pesa payment. A unique booking code is issued upon payment — this code must be presented to the conductor at boarding. Kitui Travellers reserves the right to cancel unconfirmed bookings.`,
    },
    {
      title: "2. Cancellations and Refunds",
      body: `Cancellations made at least 2 hours before departure are eligible for a full refund to your M-Pesa wallet within 3 business days. Cancellations made less than 2 hours before departure, or no-shows, are non-refundable. Kitui Travellers may cancel trips due to operational or safety reasons and will provide a full refund in such cases.`,
    },
    {
      title: "3. Passenger Responsibilities",
      body: `Passengers must arrive at the boarding point at least 15 minutes before departure. Passengers must carry a valid national ID or passport. Children under 12 must be accompanied by an adult. Passengers are responsible for their personal belongings.`,
    },
    {
      title: "4. Conduct",
      body: `Passengers are expected to behave respectfully towards staff and fellow passengers. Kitui Travellers reserves the right to refuse service to any person who is intoxicated, abusive, or who poses a safety risk. No refund will be issued in such cases.`,
    },
    {
      title: "5. Limitation of Liability",
      body: `Kitui Travellers is not liable for delays caused by traffic, weather, or events outside our control. Our liability for loss or damage to passenger property is limited to the fare paid for the journey. We carry passenger liability insurance as required by Kenyan law.`,
    },
    {
      title: "6. Account",
      body: `You are responsible for maintaining the security of your account credentials. Do not share your password. Report any unauthorized access to support@kuittravellers.co.ke immediately. Accounts used for fraudulent bookings will be permanently suspended.`,
    },
    {
      title: "7. Governing Law",
      body: `These terms are governed by the laws of Kenya. Any disputes shall be resolved under the jurisdiction of Kenyan courts.`,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md px-4 h-14 flex items-center justify-between max-w-3xl mx-auto">
        <Link href="/" className="font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>Kitui Travellers</Link>
        <Link href="/auth/login" className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90">Book Now</Link>
      </nav>
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <div>
          <h1 className="text-3xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Terms of Service</h1>
          <p className="text-sm text-muted-foreground mt-2">Last updated: March 2026</p>
        </div>
        {sections.map(({ title, body }) => (
          <div key={title} className="space-y-2">
            <h2 className="text-lg font-bold text-foreground">{title}</h2>
            <p className="text-muted-foreground leading-relaxed">{body}</p>
          </div>
        ))}
        <div className="pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground">
            By using Kitui Travellers services, you agree to these terms.
            Questions? <a href="mailto:support@kuittravellers.co.ke" className="text-primary hover:underline">support@kuittravellers.co.ke</a>
          </p>
        </div>
      </div>
    </div>
  );
}
