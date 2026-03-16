"use client";
/**
 * app/(dashboard)/driver/vehicle/page.tsx → /driver/vehicle
 */
import React from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConvexAuth } from "convex/react";
import { Bus, CheckCircle2, AlertCircle, Loader2, Tool, Calendar, Hash, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DriverVehiclePage() {
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const isLoading = profile === undefined;

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="size-6 text-primary animate-spin" /></div>;

  const typedProfile = profile as any;

  if (!typedProfile?.vehicleNumber) {
    return (
      <div className="p-5 lg:p-8 max-w-2xl mx-auto">
        <h1 className="text-2xl font-black text-foreground mb-6" style={{ fontFamily: "var(--font-syne)" }}>My Vehicle</h1>
        <div className="text-center py-16 border border-dashed border-border rounded-2xl">
          <Bus className="size-10 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="font-semibold text-foreground mb-2">No vehicle registered</p>
          <p className="text-sm text-muted-foreground">Your vehicle details will appear here after admin approval.</p>
        </div>
      </div>
    );
  }

  const VEHICLE_INFO = [
    { label: "Registration Number", value: typedProfile.vehicleNumber, icon: Hash, mono: true },
    { label: "Vehicle Type",         value: typedProfile.vehicleType,   icon: Bus,  capitalize: true },
    { label: "Seating Capacity",      value: typedProfile.vehicleCapacity ? `${typedProfile.vehicleCapacity} passengers` : "—", icon: Users },
    { label: "License Number",        value: typedProfile.licenseNumber ?? "—", icon: Hash, mono: true },
  ];

  return (
    <div className="p-5 lg:p-8 max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>My Vehicle</h1>
          <p className="text-sm text-muted-foreground">Your registered vehicle details</p>
        </div>
        <span className={cn("flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold",
          typedProfile.isVerifiedDriver
            ? "bg-emerald-400/10 text-emerald-400 border border-emerald-400/20"
            : "bg-amber-400/10 text-amber-400 border border-amber-400/20")}>
          {typedProfile.isVerifiedDriver
            ? <><CheckCircle2 className="size-3.5" /> Verified</>
            : <><AlertCircle className="size-3.5" /> Pending Verification</>}
        </span>
      </div>

      {!typedProfile.isVerifiedDriver && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-amber-400/20 bg-amber-400/5">
          <AlertCircle className="size-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-400">Under Review</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Your vehicle and license details are being reviewed by our team. This typically takes 24 hours.
              You'll be notified once verified.
            </p>
          </div>
        </div>
      )}

      {/* Vehicle card */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-4 p-6 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Bus className="size-8 text-primary" />
          </div>
          <div>
            <p className="text-xl font-black text-foreground font-mono">{typedProfile.vehicleNumber}</p>
            <p className="text-sm text-muted-foreground capitalize">{typedProfile.vehicleType ?? "Vehicle"}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-border">
          {VEHICLE_INFO.map(({ label, value, icon: Icon, mono, capitalize: cap }) => (
            <div key={label} className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="size-4 text-muted-foreground" />
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{label}</p>
              </div>
              <p className={cn("text-base font-bold text-foreground", mono && "font-mono", cap && "capitalize")}>
                {value ?? "—"}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Maintenance note */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
          <Calendar className="size-4 text-primary" /> Maintenance
        </h2>
        <p className="text-sm text-muted-foreground">
          Vehicle maintenance tracking will be available in a future update. 
          Contact your fleet manager for maintenance scheduling.
        </p>
        <p className="text-xs text-muted-foreground">
          Need to update vehicle details?{" "}
          <a href="mailto:drivers@transportme.co.ke" className="text-primary hover:underline">
            Email drivers@transportme.co.ke
          </a>
        </p>
      </div>
    </div>
  );
}
