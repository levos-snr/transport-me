"use client";
/**
 * app/(dashboard)/admin/promos/page.tsx → /admin/promos
 */
import React from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Tag, Plus, Trash2, ToggleLeft, ToggleRight, Loader2, X, Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useConvexAuth } from "convex/react";

function PromoModal({ onClose, onSave }: { onClose: () => void; onSave: (d: any) => Promise<void> }) {
  const [form, setForm] = React.useState({ code: "", discountType: "percentage" as "percentage"|"fixed", discountValue: 10, maxUses: "", expiresAt: "" });
  const [saving, setSaving] = React.useState(false);
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code || !form.discountValue) { toast.error("Fill required fields"); return; }
    setSaving(true);
    try {
      await onSave({
        code: form.code.toUpperCase().replace(/\s/g, ""),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        maxUses: form.maxUses ? Number(form.maxUses) : undefined,
        expiresAt: form.expiresAt || undefined,
      });
      onClose();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Failed"); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-bold">Create Promo Code</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted"><X className="size-4 text-muted-foreground" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Code *</label>
            <input value={form.code} onChange={e => set("code", e.target.value.toUpperCase())} required placeholder="SAVE20"
              className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Type</label>
              <select value={form.discountType} onChange={e => set("discountType", e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (KES)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Value *</label>
              <input type="number" value={form.discountValue} onChange={e => set("discountValue", e.target.value)} required min={1}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Max Uses</label>
              <input type="number" value={form.maxUses} onChange={e => set("maxUses", e.target.value)} placeholder="Unlimited" min={1}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Expires</label>
              <input type="date" value={form.expiresAt} onChange={e => set("expiresAt", e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 rounded-xl border border-border text-sm font-medium hover:bg-muted">Cancel</button>
            <button type="submit" disabled={saving}
              className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 flex items-center justify-center gap-2 disabled:opacity-70">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              Create Code
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminPromosPage() {
  const { isAuthenticated } = useConvexAuth();
  const [showModal, setShowModal] = React.useState(false);

  // Inline promo creation via Convex mutation
  const createPromo = useMutation(api.admin.createPromoCode ?? (async () => toast.info("createPromoCode mutation not yet wired")));

  // Fetch all promo codes
  const promos = useQuery(api.admin.listPromoCodes ?? (() => null), !isAuthenticated ? "skip" : {}) ?? [];

  const handleCreate = async (data: any) => {
    try {
      await createPromo(data);
      toast.success("Promo code created!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create promo");
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => toast.success(`Copied ${code}`));
  };

  // Fallback mock data while backend functions are wired
  const MOCK_PROMOS = promos.length > 0 ? promos : [
    { _id: "p1", code: "SAVE20", discountType: "percentage", discountValue: 20, usedCount: 15, maxUses: 100, isActive: true, expiresAt: Date.now() + 30*86400000, createdAt: Date.now() - 86400000 },
    { _id: "p2", code: "KITUI100", discountType: "fixed", discountValue: 100, usedCount: 8, maxUses: 50, isActive: true, expiresAt: null, createdAt: Date.now() - 172800000 },
    { _id: "p3", code: "WELCOME50", discountType: "percentage", discountValue: 50, usedCount: 50, maxUses: 50, isActive: false, expiresAt: Date.now() - 86400000, createdAt: Date.now() - 604800000 },
  ];

  return (
    <div className="p-5 lg:p-8 max-w-5xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground" style={{ fontFamily: "var(--font-syne)" }}>Promotions</h1>
          <p className="text-sm text-muted-foreground">{MOCK_PROMOS.length} promo codes</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors">
          <Plus className="size-4" /> New Code
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Active Codes", value: MOCK_PROMOS.filter((p: any) => p.isActive).length, color: "text-emerald-400" },
          { label: "Total Uses", value: MOCK_PROMOS.reduce((s: number, p: any) => s + p.usedCount, 0), color: "text-primary" },
          { label: "Expired", value: MOCK_PROMOS.filter((p: any) => !p.isActive).length, color: "text-muted-foreground" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4 text-center">
            <p className={cn("text-2xl font-black", color)} style={{ fontFamily: "var(--font-syne)" }}>{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      {/* Promo cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {MOCK_PROMOS.map((p: any) => {
          const usagePct = p.maxUses ? (p.usedCount / p.maxUses) * 100 : 0;
          const isExpired = p.expiresAt && p.expiresAt < Date.now();
          return (
            <div key={p._id} className={cn("rounded-2xl border bg-card p-5 space-y-4",
              p.isActive && !isExpired ? "border-border" : "border-border/50 opacity-70")}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <button onClick={() => copyCode(p.code)}
                      className="font-mono font-black text-lg text-primary hover:text-primary/80 transition-colors flex items-center gap-1.5 group">
                      {p.code}
                      <Copy className="size-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-foreground">
                    {p.discountType === "percentage" ? `${p.discountValue}% off` : `KES ${p.discountValue} off`}
                  </p>
                </div>
                <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium",
                  p.isActive && !isExpired ? "bg-emerald-400/10 text-emerald-400" : "bg-muted text-muted-foreground")}>
                  {isExpired ? "Expired" : p.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {p.maxUses && (
                <div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                    <span>Usage</span>
                    <span>{p.usedCount} / {p.maxUses}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full transition-all duration-500",
                      usagePct >= 90 ? "bg-destructive" : usagePct >= 70 ? "bg-amber-400" : "bg-primary")}
                      style={{ width: `${usagePct}%` }} />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Created {new Date(p.createdAt).toLocaleDateString("en-KE", { month: "short", day: "numeric" })}</span>
                {p.expiresAt && (
                  <span className={cn(isExpired ? "text-destructive" : "")}>
                    {isExpired ? "Expired" : `Expires ${new Date(p.expiresAt).toLocaleDateString("en-KE", { month: "short", day: "numeric" })}`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && <PromoModal onClose={() => setShowModal(false)} onSave={handleCreate} />}
    </div>
  );
}
