"use client";

/**
 * app/(dashboard)/admin/drivers/page.tsx  → /admin/drivers
 */

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Search, CheckCircle2, XCircle, Clock, Eye, ShieldX, Bus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function AdminDriversPage() {
  const profile      = useQuery(api.users.getMyProfile);
  const allDrivers   = useQuery(api.admin.getDriverProfiles, {});
  const verifyDriver = useMutation(api.users.verifyDriver);
  const router       = useRouter();

  const [search,  setSearch]  = React.useState("");
  const [filter,  setFilter]  = React.useState<"all" | "pending" | "verified">("all");
  const [loading, setLoading] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (profile && profile.accountType !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  const drivers = allDrivers ?? [];

  const filtered = drivers.filter((d) => {
    const s = search.toLowerCase();
    const matchSearch =
      d.userId.toLowerCase().includes(s) ||
      (d.vehicleNumber ?? "").toLowerCase().includes(s) ||
      (d.licenseNumber ?? "").toLowerCase().includes(s) ||
      (d.phone ?? "").includes(s);
    const matchFilter =
      filter === "all" ||
      (filter === "pending"  && !d.isVerifiedDriver) ||
      (filter === "verified" && !!d.isVerifiedDriver);
    return matchSearch && matchFilter;
  });

  const pendingCount  = drivers.filter((d) => !d.isVerifiedDriver).length;
  const verifiedCount = drivers.filter((d) => d.isVerifiedDriver).length;

  const handleVerify = async (userId: string, verified: boolean) => {
    setLoading(userId);
    const label = verified ? "Approved" : "Rejected";
    toast.promise(verifyDriver({ userId, verified }), {
      loading: `${verified ? "Approving" : "Rejecting"} driver…`,
      success: `Driver ${label.toLowerCase()}`,
      error:   (e) => e instanceof Error ? e.message : "Action failed",
    });
    try { await verifyDriver({ userId, verified }); } catch {}
    setLoading(null);
  };

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Drivers</h1>
          <p className="text-sm text-muted-foreground">
            {allDrivers === undefined ? "Loading…" : `${pendingCount} pending · ${verifiedCount} verified`}
          </p>
        </div>
      </div>

      {/* Pending alert */}
      {pendingCount > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-amber-400/20 bg-amber-400/5">
          <Clock className="size-5 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm">
            <span className="font-semibold text-amber-400">
              {pendingCount} driver{pendingCount > 1 ? "s" : ""}
            </span>
            {" "}awaiting verification. Review and approve or reject their applications.
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by phone, vehicle reg, or license…"
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>
        <div className="flex rounded-xl border border-input overflow-hidden shrink-0">
          {(["all", "pending", "verified"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn("px-4 h-10 text-sm capitalize transition-colors",
                filter === f ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground")}>
              {f}
              {f === "pending" && pendingCount > 0 && (
                <span className="ml-1.5 bg-amber-400 text-black rounded-full text-xs px-1.5 py-px font-bold">{pendingCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      {allDrivers === undefined ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-6 text-primary animate-spin" />
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((driver) => (
            <div key={driver._id}
              className={cn("rounded-2xl border bg-card p-5 space-y-4 transition-colors",
                !driver.isVerifiedDriver ? "border-amber-400/20" : "border-border")}>
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary shrink-0">
                    {(driver.vehicleNumber?.[0] ?? "D").toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {driver.phone ?? driver.userId.slice(0, 16) + "…"}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {driver.userId.slice(0, 24)}…
                    </p>
                  </div>
                </div>
                <span className={cn("shrink-0 text-xs px-2 py-0.5 rounded-full font-medium",
                  driver.isVerifiedDriver
                    ? "bg-emerald-400/10 text-emerald-400"
                    : "bg-amber-400/10 text-amber-400")}>
                  {driver.isVerifiedDriver ? "Verified" : "Pending"}
                </span>
              </div>

              {/* Vehicle info */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/30 text-xs">
                <div>
                  <p className="text-muted-foreground mb-0.5">Vehicle</p>
                  <p className="font-semibold text-foreground capitalize">{driver.vehicleType ?? "—"} · {driver.vehicleNumber ?? "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-0.5">Capacity</p>
                  <p className="font-semibold text-foreground">{driver.vehicleCapacity ? `${driver.vehicleCapacity} seats` : "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-0.5">License No.</p>
                  <p className="font-mono font-semibold text-foreground">{driver.licenseNumber ?? "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-0.5">Phone</p>
                  <p className="font-semibold text-foreground">{driver.phone ?? "—"}</p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="size-3" />
                Applied {new Date(driver.createdAt).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" })}
              </p>

              {/* Actions */}
              <div className="flex gap-2">
                {!driver.isVerifiedDriver ? (
                  <>
                    <button
                      onClick={() => handleVerify(driver.userId, true)}
                      disabled={loading === driver.userId}
                      className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl bg-emerald-400/10 text-emerald-400 text-xs font-semibold hover:bg-emerald-400/20 transition-colors border border-emerald-400/20 disabled:opacity-50"
                    >
                      {loading === driver.userId ? <Loader2 className="size-3 animate-spin" /> : <CheckCircle2 className="size-3" />}
                      Approve
                    </button>
                    <button
                      onClick={() => handleVerify(driver.userId, false)}
                      disabled={loading === driver.userId}
                      className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl bg-destructive/10 text-destructive text-xs font-semibold hover:bg-destructive/20 transition-colors border border-destructive/20 disabled:opacity-50"
                    >
                      {loading === driver.userId ? <Loader2 className="size-3 animate-spin" /> : <XCircle className="size-3" />}
                      Reject
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => handleVerify(driver.userId, false)}
                    disabled={loading === driver.userId}
                    className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl border border-destructive/20 text-destructive text-xs font-semibold hover:bg-destructive/10 transition-colors disabled:opacity-50"
                  >
                    <ShieldX className="size-3" />
                    Revoke Verification
                  </button>
                )}
              </div>
            </div>
          ))}

          {filtered.length === 0 && !isLoading && (
            <div className="col-span-2 text-center py-12 border border-dashed border-border rounded-2xl">
              <Bus className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground">No drivers found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const isLoading = false; // already handled above
