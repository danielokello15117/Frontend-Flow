import { useGetDashboardSummary, useGetRecentActivity, useGetSalesPipeline } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { TrendingUp, ShoppingCart, Users, Package, FileText, Target, AlertTriangle, Calendar } from "lucide-react";
import dashImg from "@assets/pexels-cottonbro-6648403_1778953566784.jpg";

const modules = [
  { name: "CRM", path: "/crm", icon: "👥", desc: "Leads & Customers" },
  { name: "Sales", path: "/sales", icon: "🛒", desc: "Orders & Quotes" },
  { name: "Invoices", path: "/invoices", icon: "📄", desc: "Billing & Receipts" },
  { name: "Inventory", path: "/inventory", icon: "📦", desc: "Stock Management" },
  { name: "Products", path: "/products", icon: "🧲", desc: "Leather Catalog" },
  { name: "Suppliers", path: "/suppliers", icon: "🚚", desc: "Marketplace" },
  { name: "Supply Chain", path: "/supply-chain", icon: "🏭", desc: "Full Pipeline" },
  { name: "Learning", path: "/learning", icon: "📚", desc: "Training & Courses" },
  { name: "Meetings", path: "/meetings", icon: "📅", desc: "Schedule & Virtual" },
  { name: "Accounting", path: "/accounting", icon: "💰", desc: "Finance & Tax" },
  { name: "Automations", path: "/automations", icon: "⚡", desc: "Workflow Rules" },
  { name: "Website", path: "/website", icon: "🌐", desc: "E-commerce Backend" },
];

function StatCard({ label, value, icon, color, sub }: { label: string; value: string | number; icon: React.ReactNode; color: string; sub?: string }) {
  return (
    <div className="bg-card border border-card-border rounded-xl p-4 flex items-start gap-4" data-testid={`card-stat-${label.toLowerCase().replace(/\s/g, '-')}`}>
      <div className={`p-2.5 rounded-lg ${color} flex-shrink-0`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs mb-1">{label}</p>
        <p className="text-foreground text-xl font-bold">{value}</p>
        {sub && <p className="text-muted-foreground text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: activity, isLoading: loadingActivity } = useGetRecentActivity();
  const { data: pipeline } = useGetSalesPipeline();

  const activityColors: Record<string, string> = {
    order_created: "bg-blue-100 text-blue-700",
    lead_updated: "bg-orange-100 text-orange-700",
    invoice_paid: "bg-green-100 text-green-700",
    customer_added: "bg-purple-100 text-purple-700",
    supplier_onboarded: "bg-teal-100 text-teal-700",
    course_enrolled: "bg-indigo-100 text-indigo-700",
    meeting_scheduled: "bg-yellow-100 text-yellow-700",
    automation_triggered: "bg-pink-100 text-pink-700",
  };

  return (
    <div className="p-6 max-w-screen-2xl mx-auto space-y-6">
      {/* Hero image strip */}
      <div className="relative rounded-2xl overflow-hidden h-36">
        <img src={dashImg} alt="Leather workshop" className="w-full h-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-sidebar/90 to-sidebar/30 flex items-center px-8">
          <div>
            <h1 className="text-white text-2xl font-bold">Welcome back</h1>
            <p className="text-white/70 text-sm mt-1">LeatherHub ERP — Your complete leather industry platform</p>
          </div>
        </div>
      </div>

      {/* Module grid */}
      <div>
        <h2 className="text-foreground font-semibold text-sm mb-3 uppercase tracking-wide text-muted-foreground">Platforms</h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {modules.map(m => (
            <a key={m.path} href={m.path} className="bg-card border border-card-border rounded-xl p-4 text-center hover:border-primary/50 hover:shadow-sm transition-all group cursor-pointer" data-testid={`module-${m.name.toLowerCase()}`}>
              <div className="text-2xl mb-2">{m.icon}</div>
              <p className="text-foreground text-xs font-semibold group-hover:text-primary transition-colors">{m.name}</p>
              <p className="text-muted-foreground text-xs mt-0.5 hidden sm:block">{m.desc}</p>
            </a>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      {loadingSummary ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="bg-card border border-card-border rounded-xl p-4 h-24 animate-pulse" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Total Revenue" value={`$${summary.totalRevenue?.toLocaleString()}`} icon={<TrendingUp size={18} className="text-green-600" />} color="bg-green-50" sub={`+${summary.revenueGrowth}% this month`} />
          <StatCard label="Total Orders" value={summary.totalOrders} icon={<ShoppingCart size={18} className="text-blue-600" />} color="bg-blue-50" sub={`+${summary.orderGrowth}% this month`} />
          <StatCard label="Customers" value={summary.totalCustomers} icon={<Users size={18} className="text-purple-600" />} color="bg-purple-50" />
          <StatCard label="Products" value={summary.totalProducts} icon={<Package size={18} className="text-amber-600" />} color="bg-amber-50" />
          <StatCard label="Pending Invoices" value={summary.pendingInvoices} icon={<FileText size={18} className="text-orange-600" />} color="bg-orange-50" />
          <StatCard label="Active Leads" value={summary.activeLeads} icon={<Target size={18} className="text-primary" />} color="bg-primary/10" />
          <StatCard label="Low Stock Items" value={summary.lowStockItems} icon={<AlertTriangle size={18} className="text-red-600" />} color="bg-red-50" />
          <StatCard label="Upcoming Meetings" value={summary.upcomingMeetings} icon={<Calendar size={18} className="text-teal-600" />} color="bg-teal-50" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline chart */}
        {pipeline && (
          <div className="bg-card border border-card-border rounded-xl p-5">
            <h3 className="text-foreground font-semibold text-sm mb-4">Sales Pipeline</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={pipeline.stages} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
                  formatter={(val: number) => [`${val} leads`, "Count"]}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Activity */}
        <div className="bg-card border border-card-border rounded-xl p-5">
          <h3 className="text-foreground font-semibold text-sm mb-4">Recent Activity</h3>
          {loadingActivity ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <div key={i} className="h-10 bg-muted rounded animate-pulse" />)}
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {(activity ?? []).map(a => (
                <div key={a.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0" data-testid={`activity-item-${a.id}`}>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${activityColors[a.type] ?? "bg-muted text-muted-foreground"}`}>
                    {a.type?.replace(/_/g, " ")}
                  </span>
                  <p className="text-foreground text-xs flex-1">{a.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
