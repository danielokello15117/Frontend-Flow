import { useState } from "react";
import { useListTenants, useCreateTenant } from "@workspace/api-client-react";
import { Plus, X, Building2, Users, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PLAN_COLORS: Record<string, string> = {
  starter: "bg-gray-100 text-gray-600",
  professional: "bg-blue-100 text-blue-700",
  enterprise: "bg-purple-100 text-purple-700",
};
const STATUS_COLORS: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  inactive: "bg-gray-100 text-gray-600",
  suspended: "bg-red-100 text-red-700",
};

export default function Tenants() {
  const { data: tenants, isLoading, refetch } = useListTenants();
  const createTenant = useCreateTenant();
  const { toast } = useToast();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", plan: "starter", status: "active", industry: "Leather Manufacturing", country: "" });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTenant.mutateAsync({ data: form });
      setShowNew(false);
      setForm({ name: "", slug: "", plan: "starter", status: "active", industry: "Leather Manufacturing", country: "" });
      refetch();
      toast({ title: "Tenant created" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const byPlan: Record<string, number> = {};
  (tenants ?? []).forEach(t => { byPlan[t.plan ?? "starter"] = (byPlan[t.plan ?? "starter"] ?? 0) + 1; });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tenants</h1>
          <p className="text-muted-foreground text-sm mt-1">Multi-tenant management — {tenants?.length ?? 0} organizations</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors" data-testid="button-new-tenant">
          <Plus size={16} /> Add Tenant
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card border border-card-border rounded-xl p-4"><Building2 size={18} className="text-primary mb-2" /><p className="text-2xl font-bold text-foreground">{tenants?.length ?? 0}</p><p className="text-muted-foreground text-xs">Total Tenants</p></div>
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4"><p className="text-2xl font-bold text-gray-700">{byPlan.starter ?? 0}</p><p className="text-muted-foreground text-xs">Starter</p></div>
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4"><p className="text-2xl font-bold text-blue-700">{byPlan.professional ?? 0}</p><p className="text-muted-foreground text-xs">Professional</p></div>
        <div className="bg-purple-50 border border-purple-100 rounded-xl p-4"><p className="text-2xl font-bold text-purple-700">{byPlan.enterprise ?? 0}</p><p className="text-muted-foreground text-xs">Enterprise</p></div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <div key={i} className="h-40 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(tenants ?? []).map(t => (
            <div key={t.id} className="bg-card border border-card-border rounded-xl p-5 hover:shadow-md transition-shadow" data-testid={`tenant-card-${t.id}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sidebar flex items-center justify-center text-sidebar-foreground font-bold text-sm">{t.name?.charAt(0)}</div>
                  <div><h3 className="font-semibold text-foreground text-sm">{t.name}</h3><p className="text-muted-foreground text-xs">/{t.slug}</p></div>
                </div>
                <div className="flex gap-1.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PLAN_COLORS[t.plan ?? "starter"]}`}>{t.plan}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[t.status ?? "active"]}`}>{t.status}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                {t.industry && <div className="flex items-center gap-2 text-muted-foreground text-xs"><Building2 size={11} /><span>{t.industry}</span></div>}
                {t.country && <div className="flex items-center gap-2 text-muted-foreground text-xs"><Globe size={11} /><span>{t.country}</span></div>}
                <div className="flex items-center gap-2 text-muted-foreground text-xs"><Users size={11} /><span>{t.userCount} user{t.userCount !== 1 ? "s" : ""}</span></div>
              </div>
              <div className="flex gap-2 mt-4">
                <button className="flex-1 text-xs py-1.5 border border-border rounded-lg text-foreground hover:bg-muted transition-colors">Manage</button>
                <button className="flex-1 text-xs py-1.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">Switch</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">Add Tenant</h2>
              <button onClick={() => setShowNew(false)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Organization Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Acme Leather Co." data-testid="input-tenant-name" />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Slug</label>
                <div className="flex items-center gap-2"><span className="text-muted-foreground text-sm">/</span><input type="text" value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value }))} className="flex-1 px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary font-mono" placeholder="acme-leather" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Plan</label>
                  <select value={form.plan} onChange={e => setForm(p => ({ ...p, plan: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="starter">Starter</option>
                    <option value="professional">Professional</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Country</label>
                  <input type="text" value={form.country} onChange={e => setForm(p => ({ ...p, country: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Kenya" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-muted transition-colors">Cancel</button>
                <button type="submit" disabled={createTenant.isPending} className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60" data-testid="button-submit-tenant">Create Tenant</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
