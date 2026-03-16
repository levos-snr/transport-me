"use client";

/**
 * app/(dashboard)/user/profile/page.tsx
 * → URL: /user/profile
 *
 * Full CRUD:
 *  - Edit name  (via authClient.updateUser)
 *  - Edit phone (via Convex updateProfile mutation)
 *  - Change password (via authClient.changePassword)
 *  - Driver vehicle info (read-only, email support link to change)
 *  - Delete account (via authClient.deleteUser — asks "DELETE" to confirm)
 */

import React from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Save, Loader2, Phone, Mail, Bus, ShieldCheck,
  Lock, Eye, EyeOff, User, Camera, AlertTriangle,
  CheckCircle2, Edit3, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useProfile } from "@/hooks/use-profile";
import { useRouter } from "next/navigation";

// ── Zod schemas ───────────────────────────────────────────────

const profileSchema = z.object({
  name:  z.string().min(2, "At least 2 characters").max(60),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Required"),
    newPassword: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "One uppercase letter required")
      .regex(/[0-9]/, "One number required"),
    confirmPassword: z.string().min(1, "Required"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ProfileForm  = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

// ── Avatar ────────────────────────────────────────────────────

function Avatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-2xl select-none">
      {initials || <User className="size-8" />}
    </div>
  );
}

// ── Section card wrapper ──────────────────────────────────────

function Section({
  title, children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h2 className="font-bold text-foreground text-base">{title}</h2>
      {children}
    </div>
  );
}

// ── Labelled field ────────────────────────────────────────────

function Field({
  label, value, icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
        <Icon className="size-3.5 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground truncate">{value || "—"}</p>
      </div>
    </div>
  );
}

// ── Input helper ─────────────────────────────────────────────

function Input({
  icon: Icon,
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon?: React.ElementType;
  error?: string;
}) {
  return (
    <div>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        )}
        <input
          {...props}
          className={cn(
            "w-full h-10 rounded-xl border bg-background text-sm",
            "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all",
            Icon ? "pl-9 pr-4" : "px-4",
            error ? "border-destructive" : "border-input",
            className,
          )}
        />
      </div>
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────

export default function UserProfilePage() {
  const router = useRouter();
  const { profile, user, isLoading } = useProfile();
  const updateProfile = useMutation(api.users.updateProfile);

  const [editingProfile, setEditingProfile] = React.useState(false);
  const [showPwForm,     setShowPwForm]     = React.useState(false);
  const [showCurrent,    setShowCurrent]    = React.useState(false);
  const [showNew,        setShowNew]        = React.useState(false);
  const [showConfirm,    setShowConfirm]    = React.useState(false);

  // ── Profile form ──────────────────────────────────────────────

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: {
      name:  user?.name  ?? "",
      phone: (profile as unknown as { phone?: string } | null)?.phone ?? "",
    },
  });

  const onSaveProfile = async (data: ProfileForm) => {
    try {
      const promises: Promise<unknown>[] = [];
      if (data.name !== user?.name) {
        promises.push(authClient.updateUser({ name: data.name }));
      }
      promises.push(
        updateProfile({ phone: data.phone || undefined }),
      );
      await Promise.all(promises);
      setEditingProfile(false);
      toast.success("Profile updated");
    } catch (err) {
      toast.error("Update failed", {
        description: err instanceof Error ? err.message : "Please try again",
      });
    }
  };

  // ── Password form ─────────────────────────────────────────────

  const pwForm = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  const onChangePassword = async (data: PasswordForm) => {
    try {
      await authClient.changePassword({
        currentPassword: data.currentPassword,
        newPassword:     data.newPassword,
        revokeOtherSessions: true,
      });
      pwForm.reset();
      setShowPwForm(false);
      toast.success("Password changed successfully");
    } catch (err) {
      toast.error("Password change failed", {
        description: err instanceof Error ? err.message : "Check your current password",
      });
    }
  };

  // ── Delete account ────────────────────────────────────────────

  const handleDeleteAccount = async () => {
    const input = prompt(
      'Type "DELETE" (all caps) to permanently delete your account. This cannot be undone.',
    );
    if (input !== "DELETE") return;
    try {
      await authClient.deleteUser();
      router.push("/");
      toast.success("Account deleted");
    } catch (err) {
      toast.error("Deletion failed", {
        description: err instanceof Error ? err.message : "Please try again",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="size-6 text-primary animate-spin" />
      </div>
    );
  }

  const typedProfile = profile as unknown as {
    accountType?: string;
    phone?: string;
    isVerifiedDriver?: boolean;
    vehicleType?: string;
    vehicleNumber?: string;
    licenseNumber?: string;
    vehicleCapacity?: number;
  } | null;

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-4 animate-in fade-in duration-400">

      {/* ── Page title ── */}
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>
          My Profile
        </h1>
        <p className="text-sm text-muted-foreground">Manage your account details</p>
      </div>

      {/* ── Identity card ── */}
      <div className="flex items-center gap-4 p-5 rounded-2xl border border-border bg-card">
        <div className="relative shrink-0">
          <Avatar name={user?.name ?? "?"} />
          <button
            onClick={() => toast.info("Avatar upload coming soon")}
            title="Change avatar"
            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-muted border border-border flex items-center justify-center hover:bg-primary/10 transition-colors"
          >
            <Camera className="size-3 text-muted-foreground" />
          </button>
        </div>
        <div className="min-w-0">
          <p className="font-bold text-lg text-foreground truncate">{user?.name}</p>
          <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn(
              "text-xs px-2 py-0.5 rounded-full font-medium capitalize",
              typedProfile?.accountType === "admin"  && "bg-destructive/10 text-destructive",
              typedProfile?.accountType === "driver" && "bg-blue-400/10 text-blue-400",
              (!typedProfile?.accountType || typedProfile.accountType === "user") && "bg-primary/10 text-primary",
            )}>
              {typedProfile?.accountType ?? "user"}
            </span>
            {typedProfile?.isVerifiedDriver && (
              <span className="flex items-center gap-1 text-xs text-emerald-400">
                <ShieldCheck className="size-3" /> Verified
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Personal info ── */}
      <Section title="Personal Information">
        {editingProfile ? (
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Full Name</label>
              <Input
                icon={User}
                placeholder="Your full name"
                error={profileForm.formState.errors.name?.message}
                {...profileForm.register("name")}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email</label>
              <Input
                icon={Mail}
                type="email"
                value={user?.email ?? ""}
                disabled
                className="bg-muted text-muted-foreground cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground">Email cannot be changed.</p>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Phone Number</label>
              <Input
                icon={Phone}
                type="tel"
                placeholder="+254 700 000 000"
                error={profileForm.formState.errors.phone?.message}
                {...profileForm.register("phone")}
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={profileForm.formState.isSubmitting}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                {profileForm.formState.isSubmitting
                  ? <Loader2 className="size-4 animate-spin" />
                  : <Save className="size-4" />}
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => { setEditingProfile(false); profileForm.reset(); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
              >
                <X className="size-4" /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="space-y-2">
              <Field label="Full Name"    value={user?.name  ?? "—"} icon={User}  />
              <Field label="Email"        value={user?.email ?? "—"} icon={Mail}  />
              <Field label="Phone"        value={typedProfile?.phone ?? "—"}      icon={Phone} />
            </div>
            <button
              onClick={() => setEditingProfile(true)}
              className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors w-fit"
            >
              <Edit3 className="size-3.5" /> Edit Details
            </button>
          </>
        )}
      </Section>

      {/* ── Password ── */}
      <Section title="Password & Security">
        <p className="text-xs text-muted-foreground -mt-2">
          Keep your account secure with a strong password.
        </p>

        {!showPwForm ? (
          <button
            onClick={() => setShowPwForm(true)}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors w-fit"
          >
            <Lock className="size-3.5" /> Change Password
          </button>
        ) : (
          <form
            onSubmit={pwForm.handleSubmit(onChangePassword)}
            className="space-y-3 pt-3 border-t border-border"
          >
            {(
              [
                { field: "currentPassword" as const, label: "Current Password", show: showCurrent, setShow: setShowCurrent },
                { field: "newPassword"     as const, label: "New Password",      show: showNew,     setShow: setShowNew     },
                { field: "confirmPassword" as const, label: "Confirm New",       show: showConfirm, setShow: setShowConfirm },
              ]
            ).map(({ field, label, show, setShow }) => (
              <div key={field} className="space-y-1.5">
                <label className="text-sm font-medium">{label}</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <input
                    type={show ? "text" : "password"}
                    {...pwForm.register(field)}
                    className={cn(
                      "w-full h-10 pl-9 pr-10 rounded-xl border bg-background text-sm",
                      "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all",
                      pwForm.formState.errors[field] ? "border-destructive" : "border-input",
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {pwForm.formState.errors[field] && (
                  <p className="text-xs text-destructive">
                    {pwForm.formState.errors[field]?.message}
                  </p>
                )}
              </div>
            ))}

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={pwForm.formState.isSubmitting}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                {pwForm.formState.isSubmitting
                  ? <Loader2 className="size-4 animate-spin" />
                  : <Lock className="size-4" />}
                Update Password
              </button>
              <button
                type="button"
                onClick={() => { setShowPwForm(false); pwForm.reset(); }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
              >
                <X className="size-4" /> Cancel
              </button>
            </div>
          </form>
        )}
      </Section>

      {/* ── Driver vehicle info (read-only) ── */}
      {typedProfile?.accountType === "driver" && (
        <Section title="Vehicle Information">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Vehicle Type",   value: typedProfile.vehicleType    },
              { label: "Registration",   value: typedProfile.vehicleNumber  },
              { label: "License No.",    value: typedProfile.licenseNumber  },
              { label: "Capacity",       value: typedProfile.vehicleCapacity ? `${typedProfile.vehicleCapacity} seats` : undefined },
            ].map(({ label, value }) => (
              <div key={label} className="p-3 rounded-xl bg-muted/30">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium capitalize text-foreground mt-0.5">{value ?? "—"}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Need to update vehicle details? Contact{" "}
            <a href="mailto:drivers@transportme.co.ke" className="text-primary hover:underline">
              drivers@transportme.co.ke
            </a>
          </p>
        </Section>
      )}

      {/* ── Danger zone ── */}
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 space-y-3">
        <h2 className="font-bold text-destructive flex items-center gap-2">
          <AlertTriangle className="size-4" /> Danger Zone
        </h2>
        <p className="text-xs text-muted-foreground">
          Permanently deletes your account, bookings, and all associated data.
          This action <strong>cannot be undone</strong>.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-destructive/40 text-destructive text-sm font-medium hover:bg-destructive/10 transition-colors"
        >
          <AlertTriangle className="size-4" /> Delete My Account
        </button>
      </div>
    </div>
  );
}
