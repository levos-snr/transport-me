"use client";
/**
 * app/(dashboard)/driver/profile/page.tsx → /driver/profile
 */
import React from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConvexAuth } from "convex/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, Loader2, Phone, Mail, User, Bus, ShieldCheck, Lock, Eye, EyeOff, AlertTriangle, X, Edit3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const profileSchema = z.object({
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, "Invalid phone number").optional().or(z.literal("")),
});
const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Required"),
  newPassword: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "One uppercase").regex(/[0-9]/, "One number"),
  confirmPassword: z.string().min(1, "Required"),
}).refine(d => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function DriverProfilePage() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const { data: session } = useSession();
  const profile       = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const updateProfile = useMutation(api.users.updateProfile);

  const [editingPhone,  setEditingPhone]  = React.useState(false);
  const [showPwForm,    setShowPwForm]    = React.useState(false);
  const [showCurrent,   setShowCurrent]  = React.useState(false);
  const [showNew,       setShowNew]      = React.useState(false);
  const [showConfirm,   setShowConfirm]  = React.useState(false);

  const typedProfile = profile as any;

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { phone: typedProfile?.phone ?? "" },
  });

  const pwForm = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onSavePhone = async (data: ProfileForm) => {
    try {
      await updateProfile({ phone: data.phone || undefined });
      setEditingPhone(false);
      toast.success("Phone updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const onChangePassword = async (data: PasswordForm) => {
    try {
      await authClient.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword, revokeOtherSessions: true });
      pwForm.reset();
      setShowPwForm(false);
      toast.success("Password changed");
    } catch (err) {
      toast.error("Password change failed", { description: err instanceof Error ? err.message : "" });
    }
  };

  if (profile === undefined) return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;

  const name    = session?.user?.name  ?? "Driver";
  const email   = session?.user?.email ?? "";
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map((w: string) => w[0]).join("").toUpperCase();

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-4 animate-in fade-in duration-400">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>My Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your driver account</p>
      </div>

      {/* Identity */}
      <div className="flex items-center gap-4 p-5 rounded-2xl border border-border bg-card">
        <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 font-black text-xl shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-lg text-foreground truncate">{name}</p>
          <p className="text-sm text-muted-foreground truncate">{email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 font-medium">Driver</span>
            {typedProfile?.isVerifiedDriver && (
              <span className="flex items-center gap-1 text-xs text-emerald-400">
                <ShieldCheck className="size-3" /> Verified
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Phone */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-foreground">Contact Details</h2>
        {editingPhone ? (
          <form onSubmit={profileForm.handleSubmit(onSavePhone)} className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input type="tel" placeholder="+254 700 000 000"
                  {...profileForm.register("phone")}
                  className={cn("w-full h-10 pl-9 pr-4 rounded-xl border bg-background text-sm font-mono",
                    "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all",
                    profileForm.formState.errors.phone ? "border-destructive" : "border-input")} />
              </div>
              {profileForm.formState.errors.phone && <p className="text-xs text-destructive">{profileForm.formState.errors.phone.message}</p>}
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={profileForm.formState.isSubmitting}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                {profileForm.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                Save
              </button>
              <button type="button" onClick={() => { setEditingPhone(false); profileForm.reset(); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted">
                <X className="size-4" /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="space-y-2">
              {[
                { label: "Email",  value: email,                    icon: Mail  },
                { label: "Phone",  value: typedProfile?.phone ?? "Not set", icon: Phone },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                  <Icon className="size-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-sm font-medium text-foreground truncate">{value}</p>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setEditingPhone(true)}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors w-fit">
              <Edit3 className="size-3.5" /> Update Phone
            </button>
          </>
        )}
      </div>

      {/* Vehicle (read-only summary) */}
      {typedProfile?.vehicleNumber && (
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
            <Bus className="size-4 text-primary" /> Vehicle Summary
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Reg No.",   value: typedProfile.vehicleNumber  },
              { label: "Type",      value: typedProfile.vehicleType    },
              { label: "Capacity",  value: typedProfile.vehicleCapacity ? `${typedProfile.vehicleCapacity} seats` : "—" },
              { label: "License",   value: typedProfile.licenseNumber  },
            ].map(({ label, value }) => (
              <div key={label} className="p-3 rounded-xl bg-muted/30">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium capitalize text-foreground mt-0.5">{value ?? "—"}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Password */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-foreground">Password</h2>
        {!showPwForm ? (
          <button onClick={() => setShowPwForm(true)}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors w-fit">
            <Lock className="size-3.5" /> Change Password
          </button>
        ) : (
          <form onSubmit={pwForm.handleSubmit(onChangePassword)} className="space-y-3 pt-2 border-t border-border">
            {([
              { field: "currentPassword" as const, label: "Current Password", show: showCurrent, setShow: setShowCurrent },
              { field: "newPassword"     as const, label: "New Password",      show: showNew,     setShow: setShowNew     },
              { field: "confirmPassword" as const, label: "Confirm New",       show: showConfirm, setShow: setShowConfirm },
            ]).map(({ field, label, show, setShow }) => (
              <div key={field} className="space-y-1.5">
                <label className="text-sm font-medium">{label}</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input type={show ? "text" : "password"} {...pwForm.register(field)}
                    className={cn("w-full h-10 pl-9 pr-10 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all",
                      pwForm.formState.errors[field] ? "border-destructive" : "border-input")} />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {pwForm.formState.errors[field] && <p className="text-xs text-destructive">{pwForm.formState.errors[field]?.message}</p>}
              </div>
            ))}
            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={pwForm.formState.isSubmitting}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50">
                {pwForm.formState.isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
                Update
              </button>
              <button type="button" onClick={() => { setShowPwForm(false); pwForm.reset(); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted">
                <X className="size-4" /> Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 space-y-3">
        <h2 className="font-bold text-destructive flex items-center gap-2 text-sm">
          <AlertTriangle className="size-4" /> Danger Zone
        </h2>
        <button
          onClick={async () => {
            const input = prompt('Type "DELETE" to permanently delete your account.');
            if (input !== "DELETE") return;
            try { await authClient.deleteUser(); router.push("/"); toast.success("Account deleted"); }
            catch (err) { toast.error("Deletion failed"); }
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-destructive/40 text-destructive text-sm font-medium hover:bg-destructive/10 transition-colors">
          <AlertTriangle className="size-4" /> Delete My Account
        </button>
      </div>
    </div>
  );
}
