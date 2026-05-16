import { useState } from "react";
import { useListInvoices, useGetInvoiceSummary, useCreateInvoice, useUpdateInvoice } from "@workspace/api-client-react";
import { Plus, X, FileText, Search, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-gray-100 text-gray-600",
  pending: "bg-yellow-100 text-yellow-700",
  paid: "bg-green-100 text-green-700",
  overdue: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-500",
};

export default function Invoices() {
  const { data: invoices, isLoading, refetch } = useListInvoices();
  const { data: summary } = useGetInvoiceSummary();
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ customerId: 1, type: "invoice", status: "draft", dueDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split("T")[0], notes: "" });

  const filtered = (invoices ?? []).filter(inv => {
    const matchSearch = inv.invoiceNumber?.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || inv.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInvoice.mutateAsync({ data: { customerId: form.customerId, type: form.type, status: form.status, dueDate: form.dueDate, notes: form.notes, items: [] } });
      setShowNew(false);
      refetch();
      toast({ title: "Invoice created" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const handleStatus = async (id: number, status: string) => {
    try {
      await updateInvoice.mutateAsync({ id, data: { status } });
      refetch();
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Invoices</h1>
          <p className="text-muted-foreground text-sm mt-1">{filtered.length} invoice{filtered.length !== 1 ? "s" : ""}</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors" data-testid="button-new-invoice">
          <Plus size={16} /> New Invoice
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Paid", value: summary.totalPaid, color: "text-green-600", bg: "bg-green-50" },
            { label: "Pending", value: summary.totalPending, color: "text-yellow-600", bg: "bg-yellow-50" },
            { label: "Overdue", value: summary.totalOverdue, color: "text-red-600", bg: "bg-red-50" },
            { label: "Draft", value: summary.totalDraft, color: "text-gray-500", bg: "bg-gray-50" },
          ].map(s => (
            <div key={s.label} className={`${s.bg} rounded-xl p-4`} data-testid={`card-invoice-${s.label.toLowerCase()}`}>
              <p className="text-muted-foreground text-xs mb-1">{s.label}</p>
              <p className={`${s.color} text-xl font-bold`}>${(s.value ?? 0).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="search" placeholder="Search invoices..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="input-search-invoices" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
          <option value="">All Statuses</option>
          {["draft","pending","paid","overdue"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Invoice</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Customer</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase hidden md:table-cell">Type</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Amount</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase hidden lg:table-cell">Due</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(inv => (
                <tr key={inv.id} className="hover:bg-muted/30 transition-colors" data-testid={`invoice-row-${inv.id}`}>
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-semibold text-foreground">{inv.invoiceNumber}</p>
                    <p className="text-muted-foreground text-xs">{inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : ""}</p>
                  </td>
                  <td className="px-4 py-3"><p className="font-medium text-foreground text-sm">{inv.customerName}</p></td>
                  <td className="px-4 py-3 hidden md:table-cell"><span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{inv.type}</span></td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-foreground">${(inv.total ?? 0).toLocaleString()}</p>
                    <p className="text-muted-foreground text-xs">Tax: ${(inv.taxAmount ?? 0).toLocaleString()}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <p className="text-foreground text-sm">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select value={inv.status ?? "draft"} onChange={e => handleStatus(inv.id!, e.target.value)} className={`text-xs px-2 py-0.5 rounded-full border-0 font-medium cursor-pointer ${STATUS_COLORS[inv.status ?? "draft"]}`} data-testid={`select-invoice-status-${inv.id}`}>
                      {["draft","pending","paid","overdue"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-muted-foreground hover:text-primary transition-colors p-1" title="Download" data-testid={`button-download-invoice-${inv.id}`}><Download size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <FileText size={32} className="mx-auto mb-3 opacity-30" />
              <p>No invoices found</p>
            </div>
          )}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">New Invoice</h2>
              <button onClick={() => setShowNew(false)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Customer Name *</label>
                <input type="text" required value={form.customerName} onChange={e => setForm(p => ({ ...p, customerName: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Customer name" data-testid="input-invoice-customer" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="invoice">Invoice</option>
                    <option value="receipt">Receipt</option>
                    <option value="credit_note">Credit Note</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Status</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    {["draft","pending","paid"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Due Date</label>
                <input type="date" value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="input-invoice-due-date" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-muted transition-colors">Cancel</button>
                <button type="submit" disabled={createInvoice.isPending} className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60" data-testid="button-submit-invoice">Create Invoice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
