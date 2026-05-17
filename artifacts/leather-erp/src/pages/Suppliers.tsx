import { useState } from "react";
import {
  useListSuppliers,
  useCreateSupplier,
} from "@workspace/api-client-react";
import {
  Plus,
  X,
  Search,
  Star,
  MapPin,
  Phone,
  Mail,
  Truck,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
const tanneryImg =
  "https://images.pexels.com/photos/7652145/pexels-photo-7652145.jpeg";

const TYPE_COLORS: Record<string, string> = {
  Farmer: "bg-green-100 text-green-700",
  Abattoir: "bg-red-100 text-red-700",
  Tannery: "bg-amber-100 text-amber-700",
  Finisher: "bg-blue-100 text-blue-700",
  Wholesaler: "bg-purple-100 text-purple-700",
  Manufacturer: "bg-indigo-100 text-indigo-700",
};
const SUPPLIER_TYPES = [
  "Farmer",
  "Abattoir",
  "Tannery",
  "Finisher",
  "Wholesaler",
  "Manufacturer",
  "Retailer",
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={12}
          className={
            i <= Math.round(rating)
              ? "text-amber-400 fill-amber-400"
              : "text-muted-foreground"
          }
        />
      ))}
      <span className="text-xs text-muted-foreground ml-1">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

export default function Suppliers() {
  const { data: suppliers, isLoading, refetch } = useListSuppliers();
  const createSupplier = useCreateSupplier();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "Tannery",
    country: "",
    city: "",
    email: "",
    phone: "",
    description: "",
    rating: 4.0,
  });

  const filtered = (suppliers ?? []).filter((s) => {
    const matchSearch =
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.country?.toLowerCase().includes(search.toLowerCase());
    const matchType = !filterType || s.type === filterType;
    return matchSearch && matchType;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSupplier.mutateAsync({
        data: { ...form, specialties: [], status: "active" },
      });
      setShowNew(false);
      setForm({
        name: "",
        type: "Tannery",
        country: "",
        city: "",
        email: "",
        phone: "",
        description: "",
        rating: 4.0,
      });
      refetch();
      toast({ title: "Supplier added to marketplace" });
    } catch {
      toast({ title: "Error", variant: "destructive" });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="relative rounded-2xl overflow-hidden h-32">
        <img
          src={supplierImg}
          alt="Tannery"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sidebar/80 to-sidebar/30 flex items-center px-8">
          <div>
            <h1 className="text-white text-2xl font-bold">
              Supplier Marketplace
            </h1>
            <p className="text-white/70 text-sm mt-1">
              Connect with farmers, tanneries, finishers & wholesalers
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-muted-foreground text-sm">
          {filtered.length} supplier{filtered.length !== 1 ? "s" : ""} listed
        </p>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          data-testid="button-new-supplier"
        >
          <Plus size={16} /> List Supplier
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterType("")}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${!filterType ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
        >
          All
        </button>
        {SUPPLIER_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(filterType === t ? "" : t)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${filterType === t ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
            data-testid={`filter-type-${t.toLowerCase()}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="relative max-w-sm">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          placeholder="Search suppliers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          data-testid="input-search-suppliers"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <div
              key={s.id}
              className="bg-card border border-card-border rounded-xl p-5 hover:shadow-md transition-shadow"
              data-testid={`supplier-card-${s.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm leading-tight">
                    {s.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[s.type ?? ""] ?? "bg-muted text-muted-foreground"}`}
                    >
                      {s.type}
                    </span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full ${s.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                    >
                      {s.status}
                    </span>
                  </div>
                </div>
              </div>
              {s.rating && <StarRating rating={s.rating} />}
              <div className="mt-3 space-y-1">
                {(s.city || s.country) && (
                  <div className="flex items-center gap-2 text-muted-foreground text-xs">
                    <MapPin size={11} />
                    <span>
                      {s.city}
                      {s.city && s.country ? ", " : ""}
                      {s.country}
                    </span>
                  </div>
                )}
                {s.email && (
                  <div className="flex items-center gap-2 text-muted-foreground text-xs">
                    <Mail size={11} />
                    <span className="truncate">{s.email}</span>
                  </div>
                )}
                {s.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground text-xs">
                    <Phone size={11} />
                    <span>{s.phone}</span>
                  </div>
                )}
              </div>
              {s.description && (
                <p className="text-muted-foreground text-xs mt-3 line-clamp-2">
                  {s.description}
                </p>
              )}
              {Array.isArray(s.specialties) && s.specialties.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {(s.specialties as string[]).slice(0, 3).map((sp, i) => (
                    <span
                      key={i}
                      className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <button
                  className="flex-1 text-xs py-1.5 border border-border rounded-lg text-foreground hover:bg-muted transition-colors"
                  data-testid={`button-contact-supplier-${s.id}`}
                >
                  Contact
                </button>
                <button
                  className="flex-1 text-xs py-1.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  data-testid={`button-view-supplier-${s.id}`}
                >
                  View Profile
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-3 text-center py-16 text-muted-foreground">
              <Truck size={40} className="mx-auto mb-3 opacity-30" />
              <p>No suppliers found</p>
            </div>
          )}
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-card-border rounded-xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground">List Supplier</h2>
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
                  Supplier Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Company name"
                  data-testid="input-supplier-name"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, type: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {SUPPLIER_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Rating
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    step={0.1}
                    value={form.rating}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        rating: parseFloat(e.target.value),
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    Country
                  </label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, country: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Kenya"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-foreground mb-1 block">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, city: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Nairobi"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="contact@supplier.com"
                />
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
                  placeholder="Brief description..."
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
                  disabled={createSupplier.isPending}
                  className="flex-1 px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60"
                  data-testid="button-submit-supplier"
                >
                  List Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
