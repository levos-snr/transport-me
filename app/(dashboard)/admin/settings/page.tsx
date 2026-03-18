"use client";
/**
 * app/(dashboard)/admin/settings/page.tsx
 * Kitui Travellers — System Settings
 * Admin-controlled feature flags and configuration.
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Settings, Loader2, Check, AlertCircle, ToggleLeft, ToggleRight, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function AdminSettingsPage() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile  = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const settings = useQuery(api.systemSettings.getAllSettings, !isAuthenticated ? "skip" : {});
  const updateBulk = useMutation(api.systemSettings.bulkUpdateSettings);

  const [form, setForm] = React.useState<Record<string, any> | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [dirty,  setDirty]  = React.useState(false);

  React.useEffect(() => {
    if (profile && profile.accountType !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  React.useEffect(() => {
    if (settings && !form) setForm({ ...settings });
  }, [settings, form]);

  const set = (key: string, value: any) => {
    setForm((f) => f ? ({ ...f, [key]: value }) : f);
    setDirty(true);
  };

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      await updateBulk({
        settings: Object.entries(form).map(([key, value]) => ({ key, value })),
      });
      toast.success("Settings saved ✓");
      setDirty(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally { setSaving(false); }
  };

  if (!form) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;
  }

  const SECTIONS = [
    {
      title: "Company Info",
      fields: [
        { key: "company_name",   label: "Company Name",   type: "text",   placeholder: "Kitui Travellers" },
        { key: "support_phone",  label: "Support Phone",  type: "text",   placeholder: "+254 700 000000" },
        { key: "support_email",  label: "Support Email",  type: "email",  placeholder: "support@…" },
        { key: "booking_code_prefix", label: "Booking Code Prefix", type: "text", placeholder: "KT" },
      ],
    },
    {
      title: "Business Rules",
      fields: [
        { key: "commission_rate",            label: "Admin Commission Rate (0–1)", type: "number", step: "0.01", min: "0", max: "1" },
        { key: "max_passengers_per_booking", label: "Max Passengers Per Booking", type: "number", min: "1", max: "50" },
        { key: "cancellation_window_hours",  label: "Cancellation Window (hours)", type: "number", min: "0" },
      ],
    },
    {
      title: "Feature Flags",
      toggles: [
        { key: "maintenance_mode",        label: "Maintenance Mode",          desc: "Blocks all new bookings and shows maintenance notice" },
        { key: "allow_new_registrations", label: "Allow New Registrations",   desc: "If disabled, no new accounts can be created" },
      ],
    },
  ];

  return (
    <div className="p-5 lg:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>System Settings</h1>
          <p className="text-sm text-muted-foreground">Global configuration for Kitui Travellers</p>
        </div>
        {dirty && (
          <button onClick={save} disabled={saving}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-70">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save Changes
          </button>
        )}
      </div>

      {form.maintenance_mode && (
        <div className="flex items-center gap-3 p-4 rounded-2xl border border-destructive/20 bg-destructive/5">
          <AlertCircle className="size-5 text-destructive shrink-0" />
          <p className="text-sm font-medium text-destructive">Maintenance mode is ON — passengers cannot make bookings</p>
        </div>
      )}

      {SECTIONS.map((section) => (
        <div key={section.title} className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border bg-muted/20">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{section.title}</p>
          </div>
          <div className="p-5 space-y-4">
            {section.fields?.map(({ key, label, type, placeholder, step, min, max }) => (
              <div key={key} className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{label}</label>
                <input
                  type={type}
                  value={form[key] ?? ""}
                  onChange={(e) => set(key, type === "number" ? Number(e.target.value) : e.target.value)}
                  placeholder={placeholder}
                  step={step}
                  min={min}
                  max={max}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
              </div>
            ))}
            {section.toggles?.map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between gap-4 py-1">
                <div>
                  <p className="text-sm font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                </div>
                <button
                  onClick={() => set(key, !form[key])}
                  className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors",
                    form[key]
                      ? "bg-primary/10 text-primary hover:bg-primary/20"
                      : "bg-muted text-muted-foreground hover:bg-muted/70")}>
                  {form[key]
                    ? <><ToggleRight className="size-4" /> On</>
                    : <><ToggleLeft className="size-4" /> Off</>}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {dirty && (
        <div className="flex justify-end">
          <button onClick={save} disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-70">
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            Save All Changes
          </button>
        </div>
      )}
    </div>
  );
}
