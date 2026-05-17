import { useState } from "react";
import {
  useListProducts,
  useCreateProduct,
  useDeleteProduct,
} from "@workspace/api-client-react";
import { Plus, Search, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
//import shoeImg from "@assets/pexels-vlada-karpovich-4668508_1778953566791.jpg";
const productImg =
  "https://images.pexels.com/photos/4668508/pexels-photo-4668508.jpeg";

const CATEGORIES = [
  "Shoes",
  "Sandals",
  "Bags",
  "Belts",
  "Car Seats",
  "Raw Hides",
  "Tanned Leather",
  "Finished Leather",
  "Other",
];
const GRADES = ["Grade A", "Grade B", "Grade C"];
const CATEGORY_IMG: Record<string, string> = { Shoes: shoeImg, Bags: bagImg };

export default function Products() {
  const { data: products, isLoading, refetch } = useListProducts();
  const createProduct = useCreateProduct();
  const deleteProduct = useDeleteProduct();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "Shoes",
    grade: "Grade A",
    color: "",
    price: "",
    unit: "piece",
    stockQuantity: 0,
    description: "",
    gender: "Unisex",
    ageGroup: "Adult",
  });

  const filtered = (products ?? []).filter(
    (p) =>
      (!filterCat || p.category === filterCat) &&
      (p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase())),
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduct.mutateAsync({
        data: { ...form, price: parseFloat(form.price) },
      });
      setShowNew(false);
      setForm({
        name: "",
        category: "Shoes",
        grade: "Grade A",
        color: "",
        price: "",
        unit: "piece",
        stockQuantity: 0,
        description: "",
        gender: "Unisex",
        ageGroup: "Adult",
      });
      refetch();
      toast({ title: "Product created successfully" });
    } catch {
      toast({
        title: "Error",
        description: "Could not create product",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteProduct.mutateAsync({ id });
      refetch();
      toast({ title: "Product deleted" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Products</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Leather catalog — {filtered.length} products
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          data-testid="button-new-product"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            data-testid="input-search-products"
          />
        </div>
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          data-testid="select-filter-category"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setView("grid")}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${view === "grid" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            Grid
          </button>
          <button
            onClick={() => setView("list")}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${view === "list" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            List
          </button>
        </div>
      </div>

      {isLoading ? (
        <div
          className={`grid ${view === "grid" ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" : "grid-cols-1"} gap-4`}
        >
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="bg-card border border-card-border rounded-xl overflow-hidden hover:shadow-md transition-shadow group"
              data-testid={`product-card-${p.id}`}
            >
              <div className="aspect-square overflow-hidden relative bg-muted">
                <img
                  src={CATEGORY_IMG[p.category ?? ""] ?? shoeImg}
                  alt={p.name ?? ""}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 right-2">
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${p.grade === "Grade A" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}
                  >
                    {p.grade}
                  </span>
                </div>
              </div>
              <div className="p-3">
                <p className="font-semibold text-foreground text-sm line-clamp-1">
                  {p.name}
                </p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  {p.category} · {p.color}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-primary font-bold text-sm">
                    ${(p.price ?? 0).toLocaleString()}
                    <span className="text-muted-foreground font-normal text-xs">
                      /{p.unit}
                    </span>
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {p.stockQuantity} in stock
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(p.id!)}
                  className="mt-2 w-full text-xs text-muted-foreground hover:text-red-600 transition-colors text-center py-1 border border-transparent hover:border-red-200 rounded"
                  data-testid={`button-delete-product-${p.id}`}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-card border border-card-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">
                  Product
                </th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase hidden md:table-cell">
                  Category
                </th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase hidden lg:table-cell">
                  Grade
                </th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">
                  Price
                </th>
                <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">
                  Stock
                </th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-muted/30 transition-colors"
                  data-testid={`product-row-${p.id}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={CATEGORY_IMG[p.category ?? ""] ?? shoeImg}
                          alt={p.name ?? ""}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          {p.name}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {p.color} · {p.gender}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-muted-foreground text-sm">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${p.grade === "Grade A" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}
                    >
                      {p.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-foreground">
                      ${(p.price ?? 0).toLocaleString()}
                      <span className="text-muted-foreground font-normal text-xs">
                        /{p.unit}
                      </span>
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p
                      className={`font-medium text-sm ${(p.stockQuantity ?? 0) < 15 ? "text-red-600" : "text-foreground"}`}
                    >
                      {p.stockQuantity}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(p.id!)}
                      className="text-muted-foreground hover:text-red-600 p-1 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">Add Product</h2>
              <button
                onClick={() => setShowNew(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g. Oxford Dress Shoe"
                  data-testid="input-product-name"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Grade
                  </label>
                  <select
                    value={form.grade}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, grade: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={0.01}
                    value={form.price}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, price: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0.00"
                    data-testid="input-product-price"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Unit
                  </label>
                  <select
                    value={form.unit}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, unit: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {[
                      "piece",
                      "pair",
                      "set",
                      "hide",
                      "side",
                      "sqft",
                      "kg",
                      "roll",
                    ].map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stockQuantity}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        stockQuantity: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Color
                  </label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, color: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="e.g. Tan Brown"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, gender: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {["Men", "Women", "Unisex"].map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  rows={2}
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Product description..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNew(false)}
                  className="flex-1 px-4 py-2 text-sm border border-border rounded-lg text-foreground hover:bg-muted transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createProduct.isPending}
                  className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60"
                  data-testid="button-submit-product"
                >
                  Add Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
