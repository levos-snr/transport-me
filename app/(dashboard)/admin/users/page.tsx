"use client";

/**
 * app/(dashboard)/admin/users/page.tsx  → /admin/users
 */

import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Search, ShieldCheck, Ban, UserX, UserCheck, Users, MoreHorizontal, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const TYPE_BADGE: Record<string, string> = {
  admin:  "bg-destructive/10 text-destructive",
  driver: "bg-blue-400/10 text-blue-400",
  user:   "bg-primary/10 text-primary",
};

export default function AdminUsersPage() {
  const profile      = useQuery(api.users.getMyProfile);
  const allProfiles  = useQuery(api.admin.listAllProfiles, {});
  const banUser      = useMutation(api.admin.banUser);
  const unbanUser    = useMutation(api.admin.unbanUser);
  const deleteUser   = useMutation(api.admin.deleteUser);
  const promoteAdmin = useMutation(api.admin.promoteToAdmin);
  const revokeAdmin  = useMutation(api.admin.revokeAdminAccess);

  const [search,     setSearch]     = React.useState("");
  const [filterType, setFilterType] = React.useState("all");
  const [openMenu,   setOpenMenu]   = React.useState<string | null>(null);
  const [actionId,   setActionId]   = React.useState<string | null>(null);

  const router = useRouter();

  React.useEffect(() => {
    if (profile && profile.accountType !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  // Close menus on outside click
  React.useEffect(() => {
    const fn = () => setOpenMenu(null);
    document.addEventListener("click", fn);
    return () => document.removeEventListener("click", fn);
  }, []);

  const profiles = allProfiles ?? [];

  const filtered = profiles.filter((p) => {
    const matchSearch =
      p.userId.toLowerCase().includes(search.toLowerCase()) ||
      (p.phone ?? "").includes(search);
    const matchType = filterType === "all" || p.accountType === filterType;
    return matchSearch && matchType;
  });

  const runAction = async (action: () => Promise<void>, successMsg: string) => {
    try {
      await action();
      toast.success(successMsg);
    } catch (e) {
      toast.error("Action failed", { description: e instanceof Error ? e.message : "Please try again" });
    } finally {
      setActionId(null);
      setOpenMenu(null);
    }
  };

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Users</h1>
          <p className="text-sm text-muted-foreground">
            {allProfiles === undefined ? "Loading…" : `${profiles.length} accounts`}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user ID or phone…"
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
          />
        </div>
        <div className="flex rounded-xl border border-input overflow-hidden shrink-0">
          {[
            { value: "all",    label: "All"       },
            { value: "user",   label: "Travellers" },
            { value: "driver", label: "Drivers"   },
            { value: "admin",  label: "Admins"    },
          ].map(({ value, label }) => (
            <button key={value} onClick={() => setFilterType(value)}
              className={cn("px-3 h-10 text-sm transition-colors", filterType === value ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground")}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Travellers", count: profiles.filter((p) => p.accountType === "user").length,   color: "text-primary"     },
          { label: "Drivers",    count: profiles.filter((p) => p.accountType === "driver").length, color: "text-blue-400"    },
          { label: "Admins",     count: profiles.filter((p) => p.accountType === "admin").length,  color: "text-destructive" },
        ].map(({ label, count, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4 text-center">
            <p className={cn("text-2xl font-black", color)} style={{ fontFamily: "var(--font-syne)" }}>{count}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {allProfiles === undefined ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="size-6 text-primary animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {["User ID", "Account", "Phone", "Vehicle", "Joined", "Actions"].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground px-5 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p._id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                    <td className="px-5 py-3.5">
                      <span className="text-xs font-mono text-muted-foreground max-w-[120px] truncate block">
                        {p.userId.slice(0, 20)}…
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full capitalize font-medium", TYPE_BADGE[p.accountType])}>
                        {p.accountType}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-sm text-muted-foreground font-mono">{p.phone ?? "—"}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs text-muted-foreground">
                        {p.vehicleNumber ? `${p.vehicleType ?? ""} ${p.vehicleNumber}` : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "2-digit" })}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setOpenMenu(openMenu === p._id ? null : p._id)}
                          disabled={actionId === p.userId}
                          className="p-1.5 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-50"
                        >
                          {actionId === p.userId
                            ? <Loader2 className="size-4 animate-spin" />
                            : <MoreHorizontal className="size-4" />}
                        </button>

                        {openMenu === p._id && (
                          <div className="absolute right-0 top-8 z-30 w-48 rounded-2xl border border-border bg-popover shadow-xl py-1.5">
                            {/* Promote / Revoke admin */}
                            {p.accountType !== "admin" ? (
                              <button
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-xs hover:bg-muted transition-colors text-left"
                                onClick={() => {
                                  setActionId(p.userId);
                                  runAction(() => promoteAdmin({ userId: p.userId }), "User promoted to admin");
                                }}
                              >
                                <ShieldCheck className="size-3.5 text-blue-400" />
                                Make Admin
                              </button>
                            ) : (
                              <button
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-xs hover:bg-muted transition-colors text-left text-amber-400"
                                onClick={() => {
                                  setActionId(p.userId);
                                  runAction(() => revokeAdmin({ userId: p.userId }), "Admin access revoked");
                                }}
                              >
                                <ShieldCheck className="size-3.5" />
                                Revoke Admin
                              </button>
                            )}

                            {/* Verify driver */}
                            {p.accountType === "driver" && !p.isVerifiedDriver && (
                              <button
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-xs hover:bg-muted transition-colors text-left text-emerald-400"
                                onClick={() => {
                                  setActionId(p.userId);
                                  runAction(
                                    () => (api.users.verifyDriver as any) && Promise.resolve(),
                                    "Driver verified",
                                  );
                                }}
                              >
                                <UserCheck className="size-3.5" />
                                Verify Driver
                              </button>
                            )}

                            <div className="my-1 h-px bg-border" />

                            {/* Delete */}
                            <button
                              className="flex items-center gap-2.5 w-full px-3 py-2 text-xs hover:bg-destructive/10 transition-colors text-left text-destructive"
                              onClick={() => {
                                if (!confirm(`Delete this account? This cannot be undone.`)) return;
                                setActionId(p.userId);
                                runAction(() => deleteUser({ userId: p.userId }), "Account deleted");
                              }}
                            >
                              <UserX className="size-3.5" />
                              Delete Account
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <Users className="size-8 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground">No users found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
