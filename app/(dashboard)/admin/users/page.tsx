"use client";
/**
 * app/(dashboard)/admin/users/page.tsx
 * Kitui Travellers — User Management
 * Full user CRUD: view, ban/unban, promote, delete. Admin-only.
 */
import React from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Users, Search, Shield, ShieldOff, Trash2, Loader2, Crown, UserX, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const ROLE_COLORS = {
  admin:  "bg-primary/10 text-primary",
  driver: "bg-blue-400/10 text-blue-400",
  user:   "bg-muted text-muted-foreground",
};

export default function AdminUsersPage() {
  const router = useRouter();
  const { isAuthenticated } = useConvexAuth();
  const profile = useQuery(api.users.getMyProfile, !isAuthenticated ? "skip" : {});
  const users   = useQuery(api.admin.listAllProfiles, !isAuthenticated ? "skip" : {});

  const banMut     = useMutation(api.admin.banUser);
  const unbanMut   = useMutation(api.admin.unbanUser);
  const deleteMut  = useMutation(api.admin.deleteUser);
  const promoteMut = useMutation(api.admin.promoteToAdmin);
  const revokeMut  = useMutation(api.admin.revokeAdminAccess);

  const [search,   setSearch]   = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<"all" | "user" | "driver" | "admin">("all");
  const [pending,  setPending]  = React.useState<string | null>(null);

  React.useEffect(() => {
    if (profile && profile.accountType !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  const filtered = (users ?? []).filter((u) => {
    const matchRole = roleFilter === "all" || u.accountType === roleFilter;
    const s = search.toLowerCase();
    const matchSearch = !search ||
      u.userId.toLowerCase().includes(s) ||
      (u.phone ?? "").includes(s);
    return matchRole && matchSearch;
  });

  const doAction = async (fn: () => Promise<any>, successMsg: string) => {
    try { await fn(); toast.success(successMsg); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
    finally { setPending(null); }
  };

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>User Management</h1>
        <p className="text-sm text-muted-foreground">
          {users ? `${users.length} accounts` : "Loading…"}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Passengers", value: (users ?? []).filter((u) => u.accountType === "user").length,   color: "text-foreground" },
          { label: "Drivers",    value: (users ?? []).filter((u) => u.accountType === "driver").length, color: "text-blue-400" },
          { label: "Banned",     value: (users ?? []).filter((u) => u.isBanned).length,                 color: "text-destructive" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4 text-center">
            <p className={cn("text-2xl font-black", color)} style={{ fontFamily: "var(--font-syne)" }}>{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user ID, phone…"
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div className="flex rounded-xl border border-input overflow-hidden bg-background shrink-0">
          {(["all","user","driver","admin"] as const).map((r) => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={cn("px-3 h-10 text-xs capitalize transition-colors",
                roleFilter === r ? "bg-primary text-primary-foreground" : "hover:bg-muted text-muted-foreground")}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {users === undefined ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="size-6 text-primary animate-spin" /></div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  {["User ID", "Phone", "Role", "Joined", "Status", "Actions"].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-muted-foreground px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filtered.map((u) => {
                  const isPending = pending === u.userId;
                  const isMe      = u.userId === profile?.userId;
                  return (
                    <tr key={u._id} className={cn("hover:bg-muted/20 transition-colors", u.isBanned && "opacity-60 bg-destructive/5")}>
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs text-muted-foreground truncate max-w-[160px]">{u.userId}</p>
                        {isMe && <span className="text-[10px] text-primary">(you)</span>}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-foreground">{u.phone ?? "—"}</td>
                      <td className="px-4 py-3.5">
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium capitalize",
                          ROLE_COLORS[u.accountType])}>
                          {u.accountType}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-muted-foreground text-xs">
                        {new Date(u.createdAt).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3.5">
                        {u.isBanned
                          ? <div>
                              <span className="text-xs text-destructive font-medium">Banned</span>
                              {u.banReason && <p className="text-[10px] text-muted-foreground">{u.banReason}</p>}
                            </div>
                          : <span className="text-xs text-emerald-400">Active</span>}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          {!isMe && (
                            <>
                              {!u.isBanned
                                ? <button disabled={isPending}
                                    onClick={() => { setPending(u.userId); const reason = prompt("Ban reason (optional):"); if (reason === null) { setPending(null); return; } doAction(() => banMut({ userId: u.userId, reason: reason || undefined }), "User banned"); }}
                                    title="Ban user" className="p-1.5 rounded-lg hover:bg-amber-400/10 text-muted-foreground hover:text-amber-400 transition-colors disabled:opacity-40">
                                    <ShieldOff className="size-3.5" />
                                  </button>
                                : <button disabled={isPending}
                                    onClick={() => { setPending(u.userId); doAction(() => unbanMut({ userId: u.userId }), "Ban lifted"); }}
                                    title="Lift ban" className="p-1.5 rounded-lg hover:bg-emerald-400/10 text-muted-foreground hover:text-emerald-400 transition-colors disabled:opacity-40">
                                    <Shield className="size-3.5" />
                                  </button>}

                              {u.accountType !== "admin"
                                ? <button disabled={isPending}
                                    onClick={() => { if (!confirm(`Promote ${u.phone ?? u.userId} to admin?`)) return; setPending(u.userId); doAction(() => promoteMut({ userId: u.userId }), "User promoted to admin"); }}
                                    title="Promote to admin" className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors disabled:opacity-40">
                                    <Crown className="size-3.5" />
                                  </button>
                                : <button disabled={isPending}
                                    onClick={() => { if (!confirm("Revoke admin access?")) return; setPending(u.userId); doAction(() => revokeMut({ userId: u.userId }), "Admin access revoked"); }}
                                    title="Revoke admin" className="p-1.5 rounded-lg hover:bg-amber-400/10 text-muted-foreground hover:text-amber-400 transition-colors disabled:opacity-40">
                                    <UserX className="size-3.5" />
                                  </button>}

                              <button disabled={isPending}
                                onClick={() => { if (!confirm(`Delete this user permanently? This cannot be undone.`)) return; setPending(u.userId); doAction(() => deleteMut({ userId: u.userId }), "User deleted"); }}
                                title="Delete" className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-40">
                                {isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <Users className="size-7 text-muted-foreground mx-auto mb-2 opacity-40" />
                <p className="text-sm text-muted-foreground">No users match your filters</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
