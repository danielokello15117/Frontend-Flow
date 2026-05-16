import { useState } from "react";
import { useListLeads, useUpdateLead, useDeleteLead, useCreateLead } from "@workspace/api-client-react";
import { Plus, Search, Building2, Mail, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STAGES = ["new", "contacted", "qualified", "proposal", "negotiation", "won", "lost"] as const;
type Stage = typeof STAGES[number];

const STAGE_HEADERS: Record<Stage, string> = {
  new: "bg-blue-500",
  contacted: "bg-cyan-500",
  qualified: "bg-purple-500",
  proposal: "bg-amber-500",
  negotiation: "bg-orange-500",
  won: "bg-green-600",
  lost: "bg-red-500",
};

interface Lead {
  id: number;
  title: string;
  stage: string;
  value: number;
  contactName?: string;
  company?: string;
  probability?: number;
}

function LeadCard({ lead, onStage }: { lead: Lead; onStage: (id: number, stage: Stage) => void }) {
  return (
    <div className="bg-card border border-card-border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow" data-testid={`lead-card-${lead.id}`}>
      <h4 className="text-foreground text-xs font-semibold mb-2 line-clamp-2">{lead.title}</h4>
      {lead.company && (
        <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1">
          <Building2 size={11} /><span className="truncate">{lead.company}</span>
        </div>
      )}
      {lead.contactName && (
        <div className="flex items-center gap-1 text-muted-foreground text-xs mb-1">
          <Mail size={11} /><span className="truncate">{lead.contactName}</span>
        </div>
      )}
      <div className="flex items-center justify-between mt-2">
        <span className="text-primary font-bold text-xs">${lead.value?.toLocaleString()}</span>
        {lead.probability !== undefined && (
          <span className="text-muted-foreground text-xs">{lead.probability}%</span>
        )}
      </div>
      <div className="mt-2">
        <select
          value={lead.stage}
          onChange={e => onStage(lead.id, e.target.value as Stage)}
          className="w-full text-xs border border-border rounded px-1 py-0.5 bg-background text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          data-testid={`select-stage-${lead.id}`}
        >
          {STAGES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>
    </div>
  );
}

export default function CRM() {
  const { data: leads, isLoading, refetch } = useListLeads();
  const updateLead = useUpdateLead();
  const createLead = useCreateLead();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", company: "", contactName: "", contactEmail: "", value: "", stage: "new", source: "Website", probability: 30 });

  const filteredLeads = (leads ?? []).filter(l =>
    l.title?.toLowerCase().includes(search.toLowerCase()) ||
    l.company?.toLowerCase().includes(search.toLowerCase()) ||
    l.contactName?.toLowerCase().includes(search.toLowerCase())
  );

  const handleStage = async (id: number, stage: Stage) => {
    try {
      await updateLead.mutateAsync({ id, data: { stage } });
      refetch();
    } catch { toast({ title: "Error", description: "Could not update stage", variant: "destructive" }); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createLead.mutateAsync({ data: { ...form, value: parseFloat(form.value) || 0 } });
      setShowNew(false);
      setForm({ title: "", company: "", contactName: "", contactEmail: "", value: "", stage: "new", source: "Website", probability: 30 });
      refetch();
      toast({ title: "Lead created successfully" });
    } catch { toast({ title: "Error", description: "Could not create lead", variant: "destructive" }); }
  };

  const pipelineValue = filteredLeads.filter(l => l.stage !== "lost" && l.stage !== "won")
    .reduce((s, l) => s + (l.value ?? 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">CRM — Sales Pipeline</h1>
          <p className="text-muted-foreground text-sm mt-1">Pipeline value: <span className="text-primary font-semibold">${pipelineValue.toLocaleString()}</span></p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors" data-testid="button-new-lead">
          <Plus size={16} /> New Lead
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input type="search" placeholder="Search leads..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="input-search-leads" />
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map(s => <div key={s} className="w-52 flex-shrink-0 h-64 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map(stage => {
            const stageLeads = filteredLeads.filter(l => l.stage === stage);
            const stageValue = stageLeads.reduce((s, l) => s + (l.value ?? 0), 0);
            return (
              <div key={stage} className="flex-shrink-0 w-56" data-testid={`column-${stage}`}>
                <div className={`${STAGE_HEADERS[stage]} text-white px-3 py-2 rounded-t-lg flex items-center justify-between`}>
                  <span className="text-xs font-semibold uppercase tracking-wide">{stage}</span>
                  <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded font-bold">{stageLeads.length}</span>
                </div>
                <div className="bg-muted/40 rounded-b-lg min-h-[200px] p-2 space-y-2">
                  {stageValue > 0 && <p className="text-xs text-muted-foreground px-1">${stageValue.toLocaleString()}</p>}
                  {stageLeads.map(lead => (
                    <LeadCard key={lead.id} lead={lead as Lead} onStage={handleStage} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">New Lead</h2>
              <button onClick={() => setShowNew(false)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Title *</label>
                <input type="text" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. Shoe Factory Supply Contract" data-testid="input-lead-title" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Company</label>
                  <input type="text" value={form.company} onChange={e => setForm(p => ({ ...p, company: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Company" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Value ($)</label>
                  <input type="number" value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="0" data-testid="input-lead-value" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Contact Name</label>
                <input type="text" value={form.contactName} onChange={e => setForm(p => ({ ...p, contactName: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Contact Name" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Stage</label>
                  <select value={form.stage} onChange={e => setForm(p => ({ ...p, stage: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    {STAGES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Probability (%)</label>
                  <input type="number" min={0} max={100} value={form.probability} onChange={e => setForm(p => ({ ...p, probability: parseInt(e.target.value) }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-muted transition-colors">Cancel</button>
                <button type="submit" disabled={createLead.isPending} className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60" data-testid="button-submit-lead">Create Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
