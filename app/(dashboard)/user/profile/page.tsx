"use client";
/**
 * app/(dashboard)/user/profile/page.tsx
 * Kitui Travellers — User Profile
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { authClient } from "@/lib/auth-client";
import {
  User, Phone, Loader2, Check, Pencil, X, KeyRound,
  Eye, EyeOff, Shield, AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function UserProfilePage() {
  const { isAuthenticated } = useConvexAuth();
  const profile    = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const updateMut  = useMutation(api.users.updateProfile);

  const [editProfile, setEditProfile] = React.useState(false);
  const [editPw,      setEditPw]      = React.useState(false);
  const [saving,      setSaving]      = React.useState(false);
  const [form, setForm] = React.useState({ phone: "" });
  const [pw,   setPw]   = React.useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = React.useState(false);

  React.useEffect(() => {
    if (profile) setForm({ phone: profile.phone ?? "" });
  }, [profile]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMut({ phone: form.phone.trim() || undefined });
      toast.success("Profile updated ✓");
      setEditProfile(false);
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
    finally { setSaving(false); }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) { toast.error("New password must be at least 8 characters"); return; }
    if (pw.next !== pw.confirm) { toast.error("Passwords do not match"); return; }
    setSaving(true);
    try {
      await authClient.changePassword({ currentPassword: pw.current, newPassword: pw.next });
      toast.success("Password changed ✓");
      setEditPw(false);
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) { toast.error(err instanceof Error ? err.message : "Incorrect current password"); }
    finally { setSaving(false); }
  };

  if (!profile) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;
  }

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>My Profile</h1>
        <p className="text-sm text-muted-foreground capitalize">{profile.accountType} account</p>
      </div>

      {/* Ban notice */}
      {profile.isBanned && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-destructive/20 bg-destructive/5">
          <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-destructive">Account Suspended</p>
            <p className="text-xs text-muted-foreground mt-0.5">{profile.banReason ?? "Contact support for details."}</p>
          </div>
        </div>
      )}

      {/* Profile info */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/20">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Account Details</p>
          {!editProfile && (
            <button onClick={() => setEditProfile(true)} className="flex items-center gap-1.5 text-xs text-primary hover:underline">
              <Pencil className="size-3" /> Edit
            </button>
          )}
        </div>
        {editProfile ? (
          <form onSubmit={saveProfile} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                <input type="tel" value={form.phone} onChange={(e) => setForm({ phone: e.target.value })}
                  placeholder="+254 7XX XXX XXX"
                  className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setEditProfile(false)} className="flex-1 h-10 rounded-xl border border-border text-sm hover:bg-muted">Cancel</button>
              <button type="submit" disabled={saving}
                className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-70">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Save
              </button>
            </div>
          </form>
        ) : (
          <div className="divide-y divide-border/50">
            {[
              { icon: User,  label: "Account Type", value: profile.accountType, cap: true },
              { icon: Phone, label: "Phone",         value: profile.phone ?? "Not set" },
            ].map(({ icon: Icon, label, value, cap }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-3.5">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="size-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className={cn("text-sm font-medium text-foreground", cap && "capitalize")}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Change password */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/20">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Password</p>
          {!editPw && (
            <button onClick={() => setEditPw(true)} className="flex items-center gap-1.5 text-xs text-primary hover:underline">
              <Pencil className="size-3" /> Change
            </button>
          )}
        </div>
        {editPw ? (
          <form onSubmit={savePassword} className="p-5 space-y-4">
            {[
              { label: "Current Password", key: "current", val: pw.current },
              { label: "New Password",     key: "next",    val: pw.next },
              { label: "Confirm New",      key: "confirm", val: pw.confirm },
            ].map(({ label, key, val }) => (
              <div key={key} className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                  <input type={showPw ? "text" : "password"} value={val} required minLength={key !== "current" ? 8 : 1}
                    onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                    className="w-full h-10 pl-9 pr-10 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  {key === "current" && (
                    <button type="button" onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div className="flex gap-3">
              <button type="button" onClick={() => setEditPw(false)} className="flex-1 h-10 rounded-xl border border-border text-sm hover:bg-muted">Cancel</button>
              <button type="submit" disabled={saving}
                className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-70">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Update
              </button>
            </div>
          </form>
        ) : (
          <div className="px-5 py-4 flex items-center gap-3 text-sm text-muted-foreground">
            <Shield className="size-4 text-primary" />
            <span>Password is set — keep it secure</span>
          </div>
        )}
      </div>

      {/* Member since */}
      <p className="text-xs text-center text-muted-foreground">
        Member since {new Date(profile.createdAt).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" })}
      </p>
    </div>
  );
}
