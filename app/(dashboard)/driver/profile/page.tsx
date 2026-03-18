"use client";
/**
 * app/(dashboard)/driver/profile/page.tsx
 * Kitui Travellers — Driver Profile
 * Real data from Convex. Driver can update phone, license number, vehicle info.
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Loader2, User, Phone, FileText, Bus, Check, Pencil, X, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function DriverProfilePage() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const vehicle = useQuery(api.vehicles.getMyVehicle, !isAuthenticated ? "skip" : {});
  const updateMut = useMutation(api.users.updateProfile);

  const [editing, setEditing] = React.useState(false);
  const [saving,  setSaving]  = React.useState(false);
  const [form,    setForm]    = React.useState({
    phone:           "",
    licenseNumber:   "",
    vehicleType:     "matatu" as "bus"|"minibus"|"matatu"|"coach",
    vehicleNumber:   "",
    vehicleCapacity: 14,
  });

  React.useEffect(() => {
    if (profile && profile.accountType !== "driver") router.replace("/dashboard");
  }, [profile, router]);

  React.useEffect(() => {
    if (profile) {
      setForm({
        phone:           profile.phone ?? "",
        licenseNumber:   profile.licenseNumber ?? "",
        vehicleType:     (profile.vehicleType as any) ?? "matatu",
        vehicleNumber:   profile.vehicleNumber ?? "",
        vehicleCapacity: profile.vehicleCapacity ?? 14,
      });
    }
  }, [profile]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateMut({
        phone:           form.phone.trim() || undefined,
        licenseNumber:   form.licenseNumber.trim() || undefined,
        vehicleType:     form.vehicleType,
        vehicleNumber:   form.vehicleNumber.trim().toUpperCase() || undefined,
        vehicleCapacity: Number(form.vehicleCapacity),
      });
      toast.success("Profile updated ✓");
      setEditing(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally { setSaving(false); }
  };

  if (!profile) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;
  }

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>My Profile</h1>
          <p className="text-sm text-muted-foreground">Driver account details</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">
            <Pencil className="size-4" /> Edit
          </button>
        )}
      </div>

      {/* Verification badge */}
      <div className={cn("flex items-center gap-3 p-4 rounded-2xl border",
        profile.isVerifiedDriver
          ? "border-emerald-400/20 bg-emerald-400/5"
          : "border-amber-400/20 bg-amber-400/5")}>
        <Shield className={cn("size-5 shrink-0", profile.isVerifiedDriver ? "text-emerald-400" : "text-amber-400")} />
        <div>
          <p className={cn("text-sm font-semibold", profile.isVerifiedDriver ? "text-emerald-400" : "text-amber-400")}>
            {profile.isVerifiedDriver ? "Verified Driver" : "Verification Pending"}
          </p>
          <p className="text-xs text-muted-foreground">
            {profile.isVerifiedDriver
              ? "Your account is verified. You can be assigned to routes."
              : "Admin will verify your account once your license details are reviewed."}
          </p>
        </div>
      </div>

      {editing ? (
        <form onSubmit={save} className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border bg-muted/20 flex items-center justify-between">
            <p className="font-semibold text-foreground">Edit Profile</p>
            <button type="button" onClick={() => setEditing(false)} className="p-1.5 rounded-lg hover:bg-muted">
              <X className="size-4 text-muted-foreground" />
            </button>
          </div>
          <div className="p-5 space-y-4">
            {[
              { label: "Phone Number",    key: "phone",         type: "tel",    placeholder: "+254 7XX XXX XXX" },
              { label: "License Number",  key: "licenseNumber", type: "text",   placeholder: "DL123456" },
              { label: "Vehicle Reg. No", key: "vehicleNumber", type: "text",   placeholder: "KCA 123A" },
              { label: "Seat Capacity",   key: "vehicleCapacity", type: "number", placeholder: "14" },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key} className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</label>
                <input type={type} value={(form as any)[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
              </div>
            ))}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Vehicle Type</label>
              <select value={form.vehicleType} onChange={(e) => setForm((f) => ({ ...f, vehicleType: e.target.value as any }))}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                {["bus","minibus","matatu","coach"].map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
          </div>
          <div className="px-5 pb-5 flex gap-3">
            <button type="button" onClick={() => setEditing(false)} className="flex-1 h-10 rounded-xl border border-border text-sm hover:bg-muted">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-70">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Save Changes
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="divide-y divide-border/50">
            {[
              { icon: Phone,    label: "Phone",            value: profile.phone ?? "Not set" },
              { icon: User,     label: "Account Type",     value: "Driver", cap: true },
              { icon: FileText, label: "License Number",   value: profile.licenseNumber ?? "Not set" },
              { icon: Bus,      label: "Vehicle Type",     value: profile.vehicleType ?? "Not set",   cap: true },
              { icon: Bus,      label: "Vehicle Reg. No",  value: profile.vehicleNumber?.toUpperCase() ?? "Not set" },
              { icon: Bus,      label: "Seat Capacity",    value: profile.vehicleCapacity ? `${profile.vehicleCapacity} seats` : "Not set" },
            ].map(({ icon: Icon, label, value, cap }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-4">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="size-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className={cn("text-sm font-medium text-foreground", cap && "capitalize")}>{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Assigned vehicle summary */}
      {vehicle && (
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Fleet Assignment</p>
          <div className="flex items-center gap-3">
            <Bus className="size-5 text-primary" />
            <div>
              <p className="font-mono font-black text-foreground">{vehicle.registrationNumber}</p>
              <p className="text-xs text-muted-foreground">{vehicle.make} {vehicle.model} · {vehicle.capacity} seats</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
