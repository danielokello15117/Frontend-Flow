import { useListSupplyChainNodes } from "@workspace/api-client-react";
import { MapPin, CheckCircle, AlertCircle } from "lucide-react";
const tanneryImg =
  "https://images.pexels.com/photos/7652145/pexels-photo-7652145.jpeg";

const NODE_TYPES = [
  "Farmer",
  "Abattoir",
  "Tannery",
  "Finisher",
  "Wholesaler",
  "Manufacturer",
  "Retailer",
];
const TYPE_ICONS: Record<string, string> = {
  Farmer: "🌾",
  Abattoir: "🥩",
  Tannery: "🏭",
  Finisher: "✨",
  Wholesaler: "📦",
  Manufacturer: "👟",
  Retailer: "🏪",
};
const TYPE_COLORS: Record<string, string> = {
  Farmer: "border-green-400 bg-green-50",
  Abattoir: "border-red-400 bg-red-50",
  Tannery: "border-amber-400 bg-amber-50",
  Finisher: "border-blue-400 bg-blue-50",
  Wholesaler: "border-purple-400 bg-purple-50",
  Manufacturer: "border-indigo-400 bg-indigo-50",
  Retailer: "border-pink-400 bg-pink-50",
};

export default function SupplyChain() {
  const { data: nodes, isLoading } = useListSupplyChainNodes();
  const nodesByType: Record<string, typeof nodes> = {};
  NODE_TYPES.forEach((t) => {
    nodesByType[t] = (nodes ?? []).filter((n) => n.type === t);
  });
  const allCerts = (nodes ?? []).flatMap((n) =>
    Array.isArray(n.certifications) ? (n.certifications as string[]) : [],
  );
  const uniqueCerts = [...new Set(allCerts)];

  return (
    <div className="p-6 space-y-6">
      <div className="relative rounded-2xl overflow-hidden h-32">
        <img
          src={supplyImg}
          alt="Supply chain"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sidebar/80 to-sidebar/30 flex items-center px-8">
          <div>
            <h1 className="text-white text-2xl font-bold">Supply Chain</h1>
            <p className="text-white/70 text-sm mt-1">
              Farm to finished leather — full pipeline visibility
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card border border-card-border rounded-xl p-4">
          <p className="text-muted-foreground text-xs mb-1">Total Nodes</p>
          <p className="text-foreground text-2xl font-bold">
            {nodes?.length ?? 0}
          </p>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-4">
          <p className="text-muted-foreground text-xs mb-1">Active</p>
          <p className="text-green-600 text-2xl font-bold">
            {(nodes ?? []).filter((n) => n.status === "active").length}
          </p>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-4">
          <p className="text-muted-foreground text-xs mb-1">Countries</p>
          <p className="text-foreground text-2xl font-bold">
            {new Set((nodes ?? []).map((n) => n.country)).size}
          </p>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-4">
          <p className="text-muted-foreground text-xs mb-1">Certifications</p>
          <p className="text-foreground text-2xl font-bold">
            {uniqueCerts.length}
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-foreground font-semibold text-sm mb-4 uppercase tracking-wide text-muted-foreground">
          Pipeline Flow
        </h2>
        {isLoading ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {NODE_TYPES.map((t) => (
              <div
                key={t}
                className="flex-shrink-0 w-56 h-64 bg-muted rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {NODE_TYPES.map((type, idx) => (
              <div
                key={type}
                className="flex-shrink-0 w-52"
                data-testid={`pipeline-stage-${type.toLowerCase()}`}
              >
                <div className={`border-2 rounded-xl p-3 ${TYPE_COLORS[type]}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{TYPE_ICONS[type]}</span>
                    <span className="font-semibold text-foreground text-sm">
                      {type}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(nodesByType[type] ?? []).map((node) => (
                      <div
                        key={node.id}
                        className="bg-white/80 rounded-lg p-2.5 shadow-sm"
                        data-testid={`node-${node.id}`}
                      >
                        <p className="font-medium text-foreground text-xs leading-tight">
                          {node.name}
                        </p>
                        <div className="flex items-center gap-1 mt-1 text-muted-foreground text-xs">
                          <MapPin size={10} />
                          <span>
                            {node.city}, {node.country}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {node.status === "active" ? (
                            <CheckCircle size={10} className="text-green-500" />
                          ) : (
                            <AlertCircle size={10} className="text-amber-500" />
                          )}
                          <span className="text-xs text-muted-foreground">
                            {node.status}
                          </span>
                        </div>
                        {node.capacity && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Cap: {node.capacity.toLocaleString()} units
                          </p>
                        )}
                        {Array.isArray(node.certifications) &&
                          (node.certifications as string[]).length > 0 && (
                            <div className="flex flex-wrap gap-0.5 mt-1">
                              {(node.certifications as string[]).map((c, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] bg-blue-100 text-blue-700 px-1 py-0.5 rounded"
                                >
                                  {c}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                    ))}
                    {(nodesByType[type] ?? []).length === 0 && (
                      <div className="text-center py-4 text-muted-foreground text-xs opacity-60">
                        No nodes listed
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {uniqueCerts.length > 0 && (
        <div>
          <h2 className="text-foreground font-semibold text-sm mb-3 uppercase tracking-wide text-muted-foreground">
            Active Certifications
          </h2>
          <div className="flex flex-wrap gap-2">
            {uniqueCerts.map((c) => (
              <span
                key={c}
                className="text-sm bg-card border border-card-border text-foreground px-3 py-1.5 rounded-full flex items-center gap-2"
                data-testid={`cert-badge-${c.toLowerCase().replace(/\s/g, "-")}`}
              >
                <CheckCircle size={13} className="text-green-500" />
                {c}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
