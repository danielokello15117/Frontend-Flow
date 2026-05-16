import { useState } from "react";
import { useListInventory, useCreateInventoryItem, useUpdateInventoryItem } from "@workspace/api-client-react";
import { Plus, X, Package, AlertTriangle, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Inventory() {
  const { data: inventory, isLoading, refetch } = useListInventory();
  const createInventory = useCreateInventoryItem();
  const updateInventory = useUpdateInventoryItem();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [showLowStock, setShowLowStock] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ productId: 1, quantity: 0, unit: "piece", warehouseId: 1, minQuantity: 10, location: "" });

  const filtered = (inventory ?? []).filter(i => {
    const matchSearch = i.productName?.toLowerCase().includes(search.toLowerCase()) ||
      i.warehouseName?.toLowerCase().includes(search.toLowerCase());
    const matchLow = !showLowStock || (i.quantity ?? 0) <= (i.minQuantity ?? 10);
    return matchSearch && matchLow;
  });

  const lowStockCount = (inventory ?? []).filter(i => (i.quantity ?? 0) <= (i.minQuantity ?? 10)).length;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInventory.mutateAsync({ data: form });
      setShowNew(false);
      setForm({ productName: "", quantity: 0, unit: "piece", warehouseName: "Main Warehouse Nairobi", minQuantity: 10, location: "" });
      refetch();
      toast({ title: "Inventory item added" });
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  const handleQtyChange = async (id: number, qty: number) => {
    try {
      await updateInventory.mutateAsync({ id, data: { quantity: qty } });
      refetch();
    } catch { toast({ title: "Error", variant: "destructive" }); }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Inventory</h1>
          <p className="text-muted-foreground text-sm mt-1">{inventory?.length ?? 0} items tracked</p>
        </div>
        <button onClick={() => setShowNew(true)} className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors" data-testid="button-new-inventory">
          <Plus size={16} /> Add Stock
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card border border-card-border rounded-xl p-4"><p className="text-muted-foreground text-xs mb-1">Total Items</p><p className="text-foreground text-2xl font-bold">{inventory?.length ?? 0}</p></div>
        <div className="bg-red-50 border border-red-100 rounded-xl p-4"><p className="text-red-600 text-xs mb-1 flex items-center gap-1"><AlertTriangle size={12} /> Low Stock</p><p className="text-red-700 text-2xl font-bold">{lowStockCount}</p></div>
        <div className="bg-card border border-card-border rounded-xl p-4"><p className="text-muted-foreground text-xs mb-1">Warehouses</p><p className="text-foreground text-2xl font-bold">{new Set((inventory ?? []).map(i => i.warehouseId)).size}</p></div>
        <div className="bg-card border border-card-border rounded-xl p-4"><p className="text-muted-foreground text-xs mb-1">Total Units</p><p className="text-foreground text-2xl font-bold">{(inventory ?? []).reduce((s, i) => s + (i.quantity ?? 0), 0).toLocaleString()}</p></div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="search" placeholder="Search inventory..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="input-search-inventory" />
        </div>
        <button onClick={() => setShowLowStock(!showLowStock)} className={`flex items-center gap-2 px-4 py-2 text-sm rounded-lg border transition-colors ${showLowStock ? "bg-red-100 border-red-300 text-red-700" : "border-border bg-background text-foreground hover:bg-muted"}`} data-testid="button-filter-low-stock">
          <AlertTriangle size={14} /> Low Stock Only
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Product</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase hidden md:table-cell">Warehouse</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase hidden lg:table-cell">Location</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Qty</th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Status</th>
                <th className="px-4 py-3">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(item => {
                const isLow = (item.quantity ?? 0) <= (item.minQuantity ?? 10);
                return (
                  <tr key={item.id} className={`hover:bg-muted/30 transition-colors ${isLow ? "bg-red-50/30" : ""}`} data-testid={`inventory-row-${item.id}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Package size={14} className={isLow ? "text-red-500" : "text-muted-foreground"} />
                        <div>
                          <p className="font-medium text-foreground text-sm">{item.productName}</p>
                          <p className="text-muted-foreground text-xs">{item.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell"><p className="text-foreground text-sm">{item.warehouseName}</p></td>
                    <td className="px-4 py-3 hidden lg:table-cell"><p className="text-muted-foreground text-xs">{item.location}</p></td>
                    <td className="px-4 py-3">
                      <p className={`font-bold text-lg ${isLow ? "text-red-600" : "text-foreground"}`}>{item.quantity}</p>
                      <p className="text-muted-foreground text-xs">Min: {item.minQuantity}</p>
                    </td>
                    <td className="px-4 py-3">
                      {isLow ? (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 w-fit"><AlertTriangle size={10} /> Low Stock</span>
                      ) : (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">In Stock</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => handleQtyChange(item.id!, Math.max(0, (item.quantity ?? 0) - 1))} className="w-6 h-6 rounded border border-border flex items-center justify-center text-foreground hover:bg-muted text-xs" data-testid={`button-decrease-${item.id}`}>-</button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => handleQtyChange(item.id!, (item.quantity ?? 0) + 1)} className="w-6 h-6 rounded border border-border flex items-center justify-center text-foreground hover:bg-muted text-xs" data-testid={`button-increase-${item.id}`}>+</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Package size={32} className="mx-auto mb-3 opacity-30" />
              <p>No inventory items found</p>
            </div>
          )}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">Add Stock Item</h2>
              <button onClick={() => setShowNew(false)} className="text-muted-foreground hover:text-foreground"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Product ID *</label>
                <input type="number" required min={1} value={form.productId} onChange={e => setForm(p => ({ ...p, productId: parseInt(e.target.value) || 1 }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Product ID" data-testid="input-inventory-product" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Quantity</label>
                  <input type="number" min={0} value={form.quantity} onChange={e => setForm(p => ({ ...p, quantity: parseInt(e.target.value) || 0 }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" data-testid="input-inventory-quantity" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Unit</label>
                  <select value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    {["piece","pair","set","hide","side","kg","roll"].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">Warehouse</label>
                <select value={form.warehouseId} onChange={e => setForm(p => ({ ...p, warehouseId: parseInt(e.target.value) }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                  <option value={1}>Main Warehouse Nairobi</option>
                  <option value={2}>Warehouse Nakuru</option>
                  <option value={3}>Warehouse Mombasa</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Min Quantity</label>
                  <input type="number" min={0} value={form.minQuantity} onChange={e => setForm(p => ({ ...p, minQuantity: parseInt(e.target.value) || 0 }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">Location</label>
                  <input type="text" value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g. Shelf A-01" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNew(false)} className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-muted transition-colors">Cancel</button>
                <button type="submit" disabled={createInventory.isPending} className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60" data-testid="button-submit-inventory">Add Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
