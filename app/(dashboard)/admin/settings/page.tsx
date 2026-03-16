"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import React from "react";
import {
  Settings,
  CreditCard,
  Bell,
  Shield,
  Globe,
  Mail,
  Save,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { redirect } from "next/navigation";

const TABS = [
  { id: "general", label: "General", icon: Settings },
  { id: "booking", label: "Booking Policy", icon: CreditCard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
];

export default function AdminSettingsPage() {
  const profile = useQuery(api.users.getMyProfile);
  const [activeTab, setActiveTab] = React.useState("general");
  const [saved, setSaved] = React.useState(false);

  if (profile && profile.accountType !== "admin") {
    redirect("/dashboard");
  }

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black" style={{ fontFamily: "var(--font-syne)" }}>System Settings</h1>
          <p className="text-sm text-muted-foreground">Configure platform-wide settings</p>
        </div>
        <button
          onClick={handleSave}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            saved
              ? "bg-emerald-400/10 text-emerald-400 border border-emerald-400/20"
              : "bg-primary text-primary-foreground hover:bg-primary/90",
          )}
        >
          <Save className="size-4" />
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Tab list */}
        <div className="sm:w-48 shrink-0">
          <nav className="space-y-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg text-sm text-left transition-colors",
                  activeTab === id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings panels */}
        <div className="flex-1 space-y-4">
          {activeTab === "general" && (
            <>
              <SettingsSection title="Platform Details">
                <SettingsField label="Platform Name" defaultValue="TransportMe" />
                <SettingsField label="Support Email" defaultValue="support@transportme.co.ke" type="email" />
                <SettingsField label="Support Phone" defaultValue="+254 700 000 000" type="tel" />
                <SettingsField label="Default Currency" defaultValue="KES" />
              </SettingsSection>

              <SettingsSection title="Operating Hours">
                <SettingsField label="Earliest Departure" defaultValue="05:00" type="time" />
                <SettingsField label="Latest Departure" defaultValue="23:00" type="time" />
              </SettingsSection>
            </>
          )}

          {activeTab === "booking" && (
            <>
              <SettingsSection title="Booking Rules">
                <SettingsField label="Max Passengers Per Booking" defaultValue="10" type="number" />
                <SettingsField label="Advance Booking Days" defaultValue="30" type="number" />
                <SettingsField label="Cancellation Window (hours)" defaultValue="2" type="number" />
              </SettingsSection>

              <SettingsSection title="Payment">
                <SettingsToggle label="M-Pesa Integration" defaultChecked />
                <SettingsToggle label="Card Payments" />
                <SettingsToggle label="Cash on Board" defaultChecked />
              </SettingsSection>

              {/* TODO: Payment gateway configuration */}
              <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-400/20 bg-amber-400/5">
                <AlertCircle className="size-4 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-amber-400">Payment Gateway</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    TODO: Integrate M-Pesa Daraja API and Stripe for real payment processing.
                    Currently using mock payment flow for demonstration.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === "notifications" && (
            <SettingsSection title="Automated Notifications">
              <SettingsToggle label="Booking Confirmation Email" defaultChecked />
              <SettingsToggle label="Payment Receipt Email" defaultChecked />
              <SettingsToggle label="Trip Reminder (24h before)" defaultChecked />
              <SettingsToggle label="Trip Reminder (2h before)" defaultChecked />
              <SettingsToggle label="Trip Completion Email" defaultChecked />
              <SettingsToggle label="Cancellation Confirmation" defaultChecked />
            </SettingsSection>
          )}

          {activeTab === "security" && (
            <>
              <SettingsSection title="Rate Limiting">
                <SettingsField label="Login Attempts Per Minute" defaultValue="10" type="number" />
                <SettingsField label="Signup Attempts Per Minute" defaultValue="5" type="number" />
              </SettingsSection>

              <SettingsSection title="Session">
                <SettingsField label="Session Duration (hours)" defaultValue="24" type="number" />
                <SettingsToggle label="Require Re-auth for Payments" defaultChecked />
              </SettingsSection>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <h3 className="font-semibold text-sm">{title}</h3>
      {children}
    </div>
  );
}

function SettingsField({
  label,
  defaultValue,
  type = "text",
}: {
  label: string;
  defaultValue: string;
  type?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label className="text-sm text-muted-foreground shrink-0">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        className="h-8 px-3 rounded-lg border border-input bg-background text-sm text-right focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary w-40"
      />
    </div>
  );
}

function SettingsToggle({
  label,
  defaultChecked = false,
}: {
  label: string;
  defaultChecked?: boolean;
}) {
  const [checked, setChecked] = React.useState(defaultChecked);
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <button
        onClick={() => setChecked(!checked)}
        className={cn(
          "relative w-10 h-5 rounded-full transition-colors",
          checked ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}
