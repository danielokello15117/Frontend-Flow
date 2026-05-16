import { useState } from "react";
import { useListAutomations, useCreateAutomation, useUpdateAutomation, useDeleteAutomation } from "@workspace/api-client-react";
import { Plus, X, Zap, Play, Pause, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TRIGGERS = ["inventory_low_stock","lead_created","invoice_overdue","order_status_shipped","schedule_monthly","lead_idle_14days","customer_added","order_created"];
const ACTIONS = ["send_email_notification","send_email","send_payment_reminder","send_sms","generate_report","update_lead_stage","create_task"];
const TRIGGER_LABELS: Record<string, string> = {
  inventory_low_stock: "Inventory Low Stock", lead_created: "Lead Created", invoice_overdue: "Invoice Overdue",
  order_status_shipped: "Order Shipped", schedule_monthly: "Monthly Schedule", lead_idle_14days: "Lead Idle 14 Days",
  customer_added: "Customer Added", order_created: "Order Created",
};
const ACTION_LABELS: Record<string, string> = {
  send_email_notification: "Send Email Notification", send_email: "Send Email", send_payment_reminder: "Send Payment Reminder",
  send_sms: "Send SMS", generate_report: "Generate Report", update_lead_stage: "Update Lead Stage", create_task: "Create Task",
};

export default function Automations() {
  const { data: automations, isLoading, refetch } = useListAutomations();
  const createAutomation = useCreateAutomation();
  const updateAutomation = useUpdateAutomation();
  const deleteAutomation = useDeleteAutomation();
  const { toast } = useToast();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", trigger: TRIGGERS[0], action: ACTIONS[0], isActive: true });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAutomation.mutateAsync({ data: { ...form, conditions: {} } });
      setShowNew(false);
      setForm({ name: "", description: "", trigger: TRIGGERS[0], action: ACTIONS[0], isActive: true });
      refetch();
      toast({ title: "Automation created" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const handleToggle = async (id: number, isActive: boolean) => {
    try {
      await updateAutomation.mutateAsync({ id, data: { isActive: !isActive } });
      refetch();
      toast({ title: !isActive ? "Automation activated" : "Automation paused" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this automation?")) return;
    try {
      await deleteAutomation.mutateAsync({ id });
      refetch();
      toast({ title: "Automation deleted" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const activeCount = (automations ?? []).filter(a => a.isActive).length;
  const totalRuns = (automations ?? []).reduce((s, a) => s + (a.runCount ?? 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Automations</h1>
          <p className="text-muted-foreground text-sm mt-1">Workflow rules & triggers — {activeCount} active</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors" data-testid="button-new-automation">
          <Plus size={16} /> New Automation
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-card border border-card-border rounded-xl p-4"><Zap size={18} className="text-primary mb-2" /><p className="text-2xl font-bold text-foreground">{automations?.length ?? 0}</p><p className="text-muted-foreground text-xs">Total</p></div>
        <div className="bg-green-50 border border-green-100 rounded-xl p-4"><Play size={18} className="text-green-600 mb-2" /><p className="text-2xl font-bold text-green-700">{activeCount}</p><p className="text-muted-foreground text-xs">Active</p></div>
        <div className="bg-card border border-card-border rounded-xl p-4"><Zap size={18} className="text-amber-500 mb-2" /><p className="text-2xl font-bold text-foreground">{totalRuns}</p><p className="text-muted-foreground text-xs">Total Runs</p></div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-3">
          {(automations ?? []).map(auto => (
            <div key={auto.id} className={`bg-card border rounded-xl p-4 ${auto.isActive ? "border-card-border" : "border-border opacity-60"}`} data-testid={`automation-card-${auto.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`p-2 rounded-lg flex-shrink-0 ${auto.isActive ? "bg-primary/10" : "bg-muted"}`}><Zap size={16} className={auto.isActive ? "text-primary" : "text-muted-foreground"} /></div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground text-sm">{auto.name}</h3>
                    {auto.description && <p className="text-muted-foreground text-xs mt-0.5">{auto.description}</p>}
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">When: {TRIGGER_LABELS[auto.trigger ?? ""] ?? auto.trigger}</span>
                      <span className="text-xs text-muted-foreground">→</span>
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Then: {ACTION_LABELS[auto.action ?? ""] ?? auto.action}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">{auto.runCount} runs</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={() => handleToggle(auto.id!, auto.isActive ?? false)} className={`p-2 rounded-lg border transition-colors ${auto.isActive ? "border-green-200 bg-green-50 text-green-600 hover:bg-green-100" : "border-border bg-background text-muted-foreground hover:bg-muted"}`} title={auto.isActive ? "Pause" : "Activate"} data-testid={`button-toggle-automation-${auto.id}`}>
                    {auto.isActive ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                  <button onClick={() => handleDelete(auto.id!)} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors" data-testid={`button-delete-automation-${auto.id}`}><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
          {(automations ?? []).length === 0 && (
            <div className="text-center py-16 text-muted-foreground"><Zap size={40} className="mx-auto mb-3 opacity-30" /><p>No automations configured</p></div>
          )}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">New Automation</h2>
              <button onClick={() => setShowNew(false)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Name *</label>
                <input type="text" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. Low Stock Alert" data-testid="input-automation-name" />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none" placeholder="What does this do?" />
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Trigger (When)</label>
                <select value={form.trigger} onChange={e => setForm(p => ({ ...p, trigger: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="select-automation-trigger">
                  {TRIGGERS.map(t => <option key={t} value={t}>{TRIGGER_LABELS[t] ?? t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Action (Then)</label>
                <select value={form.action} onChange={e => setForm(p => ({ ...p, action: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="select-automation-action">
                  {ACTIONS.map(a => <option key={a} value={a}>{ACTION_LABELS[a] ?? a}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-muted transition-colors">Cancel</button>
                <button type="submit" disabled={createAutomation.isPending} className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60" data-testid="button-submit-automation">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
