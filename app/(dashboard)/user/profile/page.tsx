"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import React from "react";
import { Save, Loader2, User, Phone, Mail, Bus, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const profileSchema = z.object({
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),
});

export default function UserProfilePage() {
  const profile = useQuery(api.users.getMyProfile);
  const updateProfile = useMutation(api.users.updateProfile);
  const [saved, setSaved] = React.useState(false);

  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm({
    resolver: zodResolver(profileSchema),
    values: { phone: profile?.phone ?? "" },
  });

  const onSubmit = async (data: { phone?: string }) => {
    await updateProfile({ phone: data.phone || undefined });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black" style={{ fontFamily: "var(--font-syne)" }}>
          My Profile
        </h1>
        <p className="text-sm text-muted-foreground">Manage your account information</p>
      </div>

      {/* Avatar + name */}
      <div className="flex items-center gap-4 p-5 rounded-xl border border-border bg-card">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-black text-primary">
          {profile?.user.name?.[0] ?? "?"}
        </div>
        <div>
          <p className="font-bold text-lg">{profile?.user.name}</p>
          <p className="text-sm text-muted-foreground">{profile?.user.email}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className={cn(
              "text-xs px-2 py-0.5 rounded-full capitalize",
              profile?.accountType === "admin" && "bg-destructive/10 text-destructive",
              profile?.accountType === "driver" && "bg-blue-400/10 text-blue-400",
              profile?.accountType === "user" && "bg-primary/10 text-primary",
            )}>
              {profile?.accountType}
            </span>
            {profile?.isVerifiedDriver && (
              <span className="flex items-center gap-1 text-xs text-emerald-400">
                <ShieldCheck className="size-3" />
                Verified Driver
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold mb-4">Contact Information</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                id="email"
                type="email"
                value={profile?.user.email ?? ""}
                disabled
                className="w-full h-10 pl-9 pr-4 rounded-lg border border-input bg-muted text-sm text-muted-foreground cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="phone" className="text-sm font-medium">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <input
                id="phone"
                type="tel"
                placeholder="+254 700 000 000"
                {...register("phone")}
                className={cn(
                  "w-full h-10 pl-9 pr-4 rounded-lg border bg-background text-sm placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
                  errors.phone ? "border-destructive" : "border-input",
                )}
              />
            </div>
            {errors.phone && (
              <p className="text-xs text-destructive">{errors.phone.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
              saved
                ? "bg-emerald-400/10 text-emerald-400"
                : "bg-primary text-primary-foreground hover:bg-primary/90",
              "disabled:opacity-50",
            )}
          >
            {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {saved ? "Saved!" : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Driver info (if driver) */}
      {profile?.accountType === "driver" && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Bus className="size-4 text-primary" />
            Vehicle Information
          </h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Vehicle Type</p>
              <p className="font-medium capitalize">{profile.vehicleType ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Registration</p>
              <p className="font-medium font-mono">{profile.vehicleNumber ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">License Number</p>
              <p className="font-medium font-mono">{profile.licenseNumber ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Capacity</p>
              <p className="font-medium">{profile.vehicleCapacity ? `${profile.vehicleCapacity} seats` : "—"}</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            To update vehicle information, contact{" "}
            <a href="mailto:drivers@transportme.co.ke" className="text-primary hover:underline">
              drivers@transportme.co.ke
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
