"use client";
/**
 * app/(dashboard)/user/profile/page.tsx
 * Kitui Travellers — User Profile (upgraded)
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import {
  User, Phone, Mail, Loader2, Check, Pencil, X, KeyRound,
  Eye, EyeOff, Shield, AlertCircle, Bus, Star, Calendar,
  IdCard, MapPin, ChevronRight, Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import Link from "next/link";

// ── Helpers ───────────────────────────────────────────────────

function initials(name?: string | null, email?: string | null): string {
  if (name) {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase();
  }
  if (email) return email[0].toUpperCase();
  return "KT";
}

function displayName(profile: {
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
}): string {
  if (profile.fullName) return profile.fullName;
  if (profile.email) return profile.email.split("@")[0].replace(/[._-]/g, " ");
  if (profile.phone) return profile.phone;
  return "Kitui Traveller";
}

// ── Main Component ────────────────────────────────────────────

export default function UserProfilePage() {
  const { isAuthenticated } = useConvexAuth();
  const profile   = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const updateMut = useMutation(api.users.updateProfile);

  const [section, setSection] = React.useState<"info" | "password" | null>(null);
  const [saving,  setSaving]  = React.useState(false);

  const [form, setForm] = React.useState({ fullName: "", phone: "" });
  const [pw,   setPw]   = React.useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = React.useState(false);

  React.useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.fullName ?? "",
        phone:    profile.phone    ?? "",
      });
    }
  }, [profile]);

  const saveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMut({
        fullName: form.fullName.trim() || undefined,
        phone:    form.phone.trim()    || undefined,
      });
      toast.success("Profile updated ✓");
      setSection(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    if (pw.next !== pw.confirm) { toast.error("Passwords do not match"); return; }
    setSaving(true);
    try {
      await authClient.changePassword({ currentPassword: pw.current, newPassword: pw.next });
      toast.success("Password changed ✓");
      setSection(null);
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Incorrect current password");
    } finally {
      setSaving(false);
    }
  };

  // ── Loading ───────────────────────────────────────────────
  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  const name   = displayName(profile);
  const inits  = initials(profile.fullName, profile.email);
  const joined = new Date(profile.createdAt).toLocaleDateString("en-KE", {
    day: "numeric", month: "long", year: "numeric",
  });

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-5 animate-in fade-in duration-300">

      {/* ── Hero card ─────────────────────────────────────── */}
      <div className="relative rounded-3xl overflow-hidden border border-border bg-card">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)", backgroundSize: "24px 24px" }} />

        {/* Top accent strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary via-primary/70 to-transparent" />

        <div className="p-6 flex items-start gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/20 flex items-center justify-center">
              <span className="text-xl font-black text-primary" style={{ fontFamily: "var(--font-syne)" }}>
                {inits}
              </span>
            </div>
            {/* Account type badge */}
            <span className={cn(
              "absolute -bottom-1.5 -right-1.5 text-[9px] font-bold uppercase tracking-widest",
              "px-1.5 py-0.5 rounded-full border",
              profile.accountType === "admin"  && "bg-amber-400/10 border-amber-400/30 text-amber-400",
              profile.accountType === "driver" && "bg-blue-400/10 border-blue-400/30 text-blue-400",
              profile.accountType === "user"   && "bg-primary/10 border-primary/20 text-primary",
            )}>
              {profile.accountType}
            </span>
          </div>

          {/* Name + meta */}
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-black text-foreground truncate leading-tight"
              style={{ fontFamily: "var(--font-syne)" }}>
              {name}
            </h1>
            {profile.email && (
              <p className="text-xs text-muted-foreground mt-0.5 truncate">{profile.email}</p>
            )}
            {profile.phone && (
              <p className="text-xs text-muted-foreground">{profile.phone}</p>
            )}
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-muted-foreground/70">
              <Calendar className="size-3" />
              <span>Member since {joined}</span>
            </div>
          </div>

          {/* Driver badge */}
          {profile.accountType === "driver" && profile.isVerifiedDriver && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-400/10 border border-emerald-400/20 shrink-0">
              <Check className="size-3 text-emerald-400" />
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide">Verified</span>
            </div>
          )}
        </div>

        {/* Quick stats row */}
        <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
          {[
            { label: "Account",  value: profile.accountType, cap: true },
            { label: "Status",   value: profile.isBanned ? "Suspended" : "Active",
              className: profile.isBanned ? "text-destructive" : "text-emerald-400" },
            { label: "Trips",    value: profile.totalTrips != null ? String(profile.totalTrips) : "—" },
          ].map(({ label, value, cap, className }) => (
            <div key={label} className="px-4 py-3 text-center">
              <p className={cn("text-sm font-bold text-foreground", cap && "capitalize", className)}>{value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Ban notice ────────────────────────────────────── */}
      {profile.isBanned && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-destructive/20 bg-destructive/5">
          <AlertCircle className="size-4 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-destructive">Account Suspended</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {profile.banReason ?? "Please contact support for details."}
            </p>
          </div>
        </div>
      )}

      {/* ── Edit Info section ─────────────────────────────── */}
      <SectionCard
        title="Personal Details"
        open={section === "info"}
        onEdit={() => setSection(section === "info" ? null : "info")}
        editLabel="Edit"
      >
        {section === "info" ? (
          <form onSubmit={saveInfo} className="p-5 space-y-4">
            <Field label="Full Name" icon={User}>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="Your full name"
                className={inputCls}
              />
            </Field>
            <Field label="Phone Number" icon={Phone}>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+254 7XX XXX XXX"
                className={inputCls}
              />
            </Field>
            <FormActions saving={saving} onCancel={() => setSection(null)} />
          </form>
        ) : (
          <div className="divide-y divide-border/50">
            <InfoRow icon={User}  label="Full Name"    value={profile.fullName ?? "Not set"} dim={!profile.fullName} />
            <InfoRow icon={Mail}  label="Email"        value={profile.email    ?? "Not set"} dim={!profile.email} />
            <InfoRow icon={Phone} label="Phone"        value={profile.phone    ?? "Not set"} dim={!profile.phone} />
            <InfoRow icon={IdCard} label="Account Type" value={profile.accountType} capitalize />
            {profile.accountType === "driver" && (
              <>
                <InfoRow icon={Bus}    label="Vehicle Type"   value={profile.vehicleType   ?? "Not set"} capitalize dim={!profile.vehicleType} />
                <InfoRow icon={MapPin} label="Vehicle Number" value={profile.vehicleNumber ?? "Not set"} dim={!profile.vehicleNumber} />
              </>
            )}
          </div>
        )}
      </SectionCard>

      {/* ── Change Password section ───────────────────────── */}
      <SectionCard
        title="Password & Security"
        open={section === "password"}
        onEdit={() => setSection(section === "password" ? null : "password")}
        editLabel="Change"
      >
        {section === "password" ? (
          <form onSubmit={savePassword} className="p-5 space-y-4">
            {([
              { label: "Current Password", key: "current" },
              { label: "New Password",     key: "next"    },
              { label: "Confirm New",      key: "confirm" },
            ] as const).map(({ label, key }) => (
              <Field key={key} label={label} icon={KeyRound}>
                <input
                  type={showPw ? "text" : "password"}
                  value={pw[key]}
                  required
                  minLength={key !== "current" ? 8 : 1}
                  onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                  className={cn(inputCls, "pr-10")}
                />
                {key === "confirm" && (
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                )}
              </Field>
            ))}
            <FormActions saving={saving} onCancel={() => { setSection(null); setPw({ current: "", next: "", confirm: "" }); }} />
          </form>
        ) : (
          <div className="px-5 py-4 flex items-center gap-3 text-sm text-muted-foreground">
            <Shield className="size-4 text-primary shrink-0" />
            <span>Password is set — keep it secure</span>
          </div>
        )}
      </SectionCard>

      {/* ── Quick links ───────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { href: "/user/bookings",      icon: Bus,      label: "My Bookings",    sub: "View all trips"       },
          { href: "/user/notifications", icon: Sparkles, label: "Notifications",  sub: "Check your alerts"    },
        ].map(({ href, icon: Icon, label, sub }) => (
          <Link key={href} href={href}
            className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/30 hover:bg-primary/5 transition-all group">
            <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Icon className="size-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground">{label}</p>
              <p className="text-[11px] text-muted-foreground">{sub}</p>
            </div>
            <ChevronRight className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
          </Link>
        ))}
      </div>

    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────

const inputCls =
  "relative w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm " +
  "focus:outline-none focus:ring-2 focus:ring-primary/30 transition-shadow";

function SectionCard({
  title, open, onEdit, editLabel, children,
}: {
  title: string;
  open: boolean;
  onEdit: () => void;
  editLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-muted/20">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{title}</p>
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 text-xs text-primary hover:underline"
        >
          {open ? <><X className="size-3" /> Cancel</> : <><Pencil className="size-3" /> {editLabel}</>}
        </button>
      </div>
      {children}
    </div>
  );
}

function Field({
  label, icon: Icon, children,
}: {
  label: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        {children}
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon, label, value, capitalize, dim,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  capitalize?: boolean;
  dim?: boolean;
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-3.5">
      <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className="size-4 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className={cn("text-sm font-medium text-foreground truncate", capitalize && "capitalize", dim && "text-muted-foreground/50 italic")}>
          {value}
        </p>
      </div>
    </div>
  );
}

function FormActions({ saving, onCancel }: { saving: boolean; onCancel: () => void }) {
  return (
    <div className="flex gap-3 pt-1">
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 h-10 rounded-xl border border-border text-sm hover:bg-muted transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving}
        className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-70 transition-opacity"
      >
        {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
        Save
      </button>
    </div>
  );
}