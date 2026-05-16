import { useState } from "react";
import { useListOrders, useUpdateOrder } from "@workspace/api-client-react";
import { ShoppingCart, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function Orders() {
  const { data: orders, isLoading, refetch } = useListOrders();
  const updateOrder = useUpdateOrder();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const filtered = (orders ?? []).filter(o => {
    const matchSearch = o.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalRevenue = filtered.reduce((s, o) => s + (o.total ?? 0), 0);

  const handleStatus = async (id: number, status: string) => {
    try {
      await updateOrder.mutateAsync({ id, data: { status } });
      refetch();
      toast({ title: "Order status updated" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sales Orders</h1>
          <p className="text-muted-foreground text-sm mt-1">Total: <span className="text-primary font-semibold">${totalRevenue.toLocaleString()}</span></p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="search" placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="input-search-orders" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="select-filter-status">
          <option value="">All Statuses</option>
          {["pending","processing","shipped","delivered","cancelled"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {["pending","processing","shipped","delivered","cancelled"].map(s => {
          const cnt = (orders ?? []).filter(o => o.status === s).length;
          return (
            <button key={s} onClick={() => setFilterStatus(filterStatus === s ? "" : s)} className={`p-3 rounded-xl border text-center transition-all ${filterStatus === s ? "border-primary bg-primary/10" : "border-card-border bg-card"}`} data-testid={`card-status-${s}`}>
              <p className="text-xl font-bold text-foreground">{cnt}</p>
              <p className={`text-xs mt-0.5 px-2 py-0.5 rounded-full inline-block ${STATUS_COLORS[s]}`}>{s}</p>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Order #</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Customer</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase hidden md:table-cell">Items</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Total</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Status</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(o => (
                <tr key={o.id} className="hover:bg-muted/30 transition-colors" data-testid={`order-row-${o.id}`}>
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-semibold text-foreground">{o.orderNumber}</p>
                    <p className="text-muted-foreground text-xs">{o.createdAt ? new Date(o.createdAt).toLocaleDateString() : ""}</p>
                  </td>
                  <td className="px-4 py-3"><p className="font-medium text-foreground text-sm">{o.customerName}</p></td>
                  <td className="px-4 py-3 hidden md:table-cell"><p className="text-muted-foreground text-xs">{Array.isArray(o.items) ? o.items.length : 0} item(s)</p></td>
                  <td className="px-4 py-3"><p className="font-bold text-foreground">${(o.total ?? 0).toLocaleString()}</p></td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[o.status ?? "pending"]}`}>{o.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <select value={o.status ?? "pending"} onChange={e => handleStatus(o.id!, e.target.value)} className="text-xs border border-border rounded px-2 py-1 bg-background text-foreground focus:outline-none" data-testid={`select-order-status-${o.id}`}>
                      {["pending","processing","shipped","delivered","cancelled"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart size={32} className="mx-auto mb-3 opacity-30" />
              <p>No orders found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
