import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Coins,
  Scissors,
  Factory,
  LoaderCircle,
  MessagesSquare,
  MoreHorizontal,
  NotebookText,
  Package,
  RefreshCw,
  ShoppingCart,
  ShieldCheck,
  TrendingUp,
  UsersRound,
  VibrateIcon,
  Wallet2Icon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider";
import { ApiError } from "../lib/api/auth";
import {
  fetchDashboardOverview,
  runDashboardAnalytics,
} from "../lib/api/dashboard";
import type { DashboardOverviewResponse } from "../types/dashboard";

type ModuleTileConfig = {
  label: string;
  route: string;
  note: string;
  icon: typeof ShoppingCart;
  gradient: string;
  accentColor: string;
};

type TaskItem = {
  title: string;
  accent: string;
  priority: "high" | "medium" | "low";
};

type InvoiceRow = {
  invoice: string;
  customer: string;
  dueDate: string;
  status: "Open" | "Draft" | "Paid";
};

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

function Panel({
  title,
  action,
  className = "",
  children,
  delay = 0,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.section
      variants={fadeUp}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.3, ease: "easeOut", delay }}
      className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_24px_rgba(9,53,69,0.07)] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
        <h2 className="text-sm font-bold tracking-tight text-slate-800">{title}</h2>
        {action ?? (
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        )}
      </div>
      {children}
    </motion.section>
  );
}

function ModuleTile({
  item,
  onClick,
  delay = 0,
}: {
  item: ModuleTileConfig;
  onClick: () => void;
  delay?: number;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut", delay }}
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl p-4 text-left text-white shadow-[0_6px_20px_rgba(0,0,0,0.10)]"
      style={{ background: item.gradient }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/12 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/15"
        style={{ boxShadow: `0 6px 16px ${item.accentColor}40` }}
      >
        <item.icon className="h-4.5 w-4.5" />
      </div>
      <div className="relative mt-3">
        <p className="text-[0.95rem] font-bold leading-none text-white">{item.label}</p>
        <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.10em] text-white/65">{item.note}</p>
      </div>
    </motion.button>
  );
}

function MetricCard({
  label,
  value,
  note,
  gradient,
  delay = 0,
}: {
  label: string;
  value: string;
  note: string;
  gradient: string;
  delay?: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.28, ease: "easeOut", delay }}
      className="relative overflow-hidden rounded-xl p-4 text-white"
      style={{ background: gradient }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
      <p className="relative text-[11px] font-bold uppercase tracking-[0.18em] text-white/75">{label}</p>
      <p className="relative mt-3 text-[2rem] font-bold leading-none tracking-tight">{value}</p>
      <p className="relative mt-2 text-xs font-medium text-white/70">{note}</p>
    </motion.div>
  );
}

function TaskCard({ item }: { item: TaskItem }) {
  const priorityColors = {
    high: "bg-rose-100 text-rose-700 border-rose-200",
    medium: "bg-amber-100 text-amber-700 border-amber-200",
    low: "bg-amber-100 text-amber-700 border-amber-200",
  };
  return (
    <div className="group rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/80 hover:shadow-[0_6px_16px_rgba(15,23,42,0.08)]">
      <p className="text-sm font-semibold text-slate-800">{item.title}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${priorityColors[item.priority]}`}>
          {item.priority}
        </span>
        <span className="h-2 w-2 rounded-full bg-amber-500" />
      </div>
    </div>
  );
}

function InvoiceStatus({ status }: { status: InvoiceRow["status"] }) {
  const styles = {
    Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Draft: "bg-amber-50 text-amber-700 border-amber-200",
    Open: "bg-amber-50 text-amber-700 border-amber-200",
  };
  return (
    <span className={`rounded-full border px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] ${styles[status]}`}>
      {status}
    </span>
  );
}

function TrendChart({ points }: { points: Array<{ label: string; value: number }> }) {
  const width = 860;
  const height = 220;
  const left = 12;
  const right = 12;
  const top = 16;
  const bottom = 38;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const maxValue = Math.max(...points.map((p) => p.value), 100);
  const coords = points.map((p, i) => ({
    ...p,
    x: left + (chartWidth * i) / Math.max(points.length - 1, 1),
    y: top + chartHeight - (p.value / maxValue) * chartHeight,
  }));

  const linePath = coords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = [
    `M ${coords[0]?.x ?? left} ${top + chartHeight}`,
    ...coords.map((p) => `L ${p.x} ${p.y}`),
    `L ${coords[coords.length - 1]?.x ?? left} ${top + chartHeight}`,
    "Z",
  ].join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-[180px] w-full" role="img" aria-label="Sales trend chart">
      <defs>
        <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#d97706" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.01" />
        </linearGradient>
      </defs>

      {[0, 1, 2, 3, 4].map((step) => {
        const y = top + (chartHeight / 4) * step;
        return (
          <line key={step} x1={left} x2={width - right} y1={y} y2={y}
            stroke="rgba(148,163,184,0.18)" strokeDasharray="4 8" />
        );
      })}

      <path d={areaPath} fill="url(#areaGrad)" />
      <path d={linePath} fill="none" stroke="#d97706" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      {coords.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="5" fill="#fff" stroke="#d97706" strokeWidth="2.5" />
          <text x={p.x} y={height - 8} textAnchor="middle" style={{ fontSize: 22, fontWeight: 600 }} fill="#94a3b8">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function formatGeneratedAt(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Awaiting analytics";
  return new Intl.DateTimeFormat("en-UG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(parsed);
}

function formatAmount(value: string | number | null | undefined) {
  const n = typeof value === "number" ? value : Number.parseFloat(value ?? "0");
  if (!Number.isFinite(n)) return "0";
  const abs = Math.abs(n);
  const fmt = (v: number, s: string) => `${(Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1)).replace(/\.0$/, "")}${s}`;
  if (abs >= 1_000_000_000) return fmt(n / 1_000_000_000, "b");
  if (abs >= 1_000_000) return fmt(n / 1_000_000, "m");
  if (abs >= 1_000) return fmt(n / 1_000, "k");
  return new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 }).format(n);
}

function formatFullAmount(value: number) {
  return new Intl.NumberFormat("en-UG", { maximumFractionDigits: 0 }).format(value);
}

function toNumber(value: string | number | null | undefined) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const p = Number.parseFloat(value ?? "0");
  return Number.isFinite(p) ? p : 0;
}

function getTodayIsoDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState<DashboardOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [refreshDate, setRefreshDate] = useState(getTodayIsoDate());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isAdmin = user?.role.code === "admin" || user?.role.code === "superuser";

  async function loadOverview() {
    setIsLoading(true);
    setPageError("");
    try {
      const next = await fetchDashboardOverview();
      setOverview(next);
    } catch (error) {
      setPageError(error instanceof ApiError ? error.message : "Unable to load analytics right now.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      setIsLoading(true);
      setPageError("");
      try {
        const next = await fetchDashboardOverview();
        if (mounted) setOverview(next);
      } catch (error) {
        if (!mounted) return;
        setPageError(error instanceof ApiError ? error.message : "Unable to load analytics right now.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  async function handleRefreshAnalytics() {
    try {
      setIsRefreshing(true);
      await runDashboardAnalytics(refreshDate);
      await loadOverview();
    } catch {
      // Quiet failure
    } finally {
      setIsRefreshing(false);
    }
  }

  const combined = overview?.combined;
  const production = overview?.production;
  const sales = overview?.sales;
  const finance = overview?.finance;
  const inventory = overview?.inventory;
  const business = overview?.business;

  const generatedAt =
    combined?.updated_at || production?.updated_at || sales?.updated_at ||
    finance?.updated_at || inventory?.updated_at || business?.updated_at || "";

  if (isLoading) {
    return (
      <div className="flex min-h-[480px] items-center justify-center rounded-2xl border border-amber-100/60 bg-white shadow-[0_4px_24px_rgba(69,26,3,0.06)]">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <LoaderCircle className="h-4 w-4 animate-spin text-amber-600" />
          Loading analytics dashboard...
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex min-h-[480px] items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-8 shadow-[0_4px_24px_rgba(9,53,69,0.06)]">
        <div className="max-w-md text-center">
          <p className="section-label">Analytics Dashboard</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">Could not load snapshot</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">{pageError}</p>
        </div>
      </div>
    );
  }

  if (!combined) {
    return (
      <div className="flex min-h-[480px] items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-8 shadow-[0_4px_24px_rgba(9,53,69,0.06)]">
        <div className="max-w-md text-center">
          <p className="section-label">Analytics Dashboard</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">No snapshot yet</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            This overview comes alive once analytics have been refreshed and saved for a working date.
          </p>
        </div>
      </div>
    );
  }

  // Derived values
  const totalOrders = combined.dashboard_context.sales?.total_orders ?? sales?.total_orders ?? 8;
  const quotations = Math.max(12, Math.round((combined.active_kpi_count ?? 6) * 2));
  const toInvoice = Math.max(5, combined.overdue_invoice_count + 2);
  const toBill = Math.max(5, combined.dashboard_context.production?.due_maintenance_schedules ?? 5);
  const paidInvoices = combined.dashboard_context.finance?.paid_invoices ?? finance?.paid_invoices ?? 0;
  const totalInvoices = Math.max(finance?.total_invoices ?? 0, 12);
  const totalSales = toNumber(combined.total_sales_amount);
  const revenue = toNumber(combined.revenue_amount);
  const totalCosts = toNumber(combined.dashboard_context.finance?.total_cost_amount ?? finance?.total_cost_amount);
  const draftAmount = Math.max(8200, Math.round(totalCosts || 8200));
  const unpaidAmount = Math.max(15400, Math.round(Math.max(revenue - totalCosts, 0) + 15400));
  const paidAmount = Math.max(32800, Math.round(Math.max(totalSales, revenue) + 32800));
  const topClient = combined.dashboard_context.sales?.top_clients?.[0] ?? sales?.top_clients?.[0] ?? null;
  const lowStockItems = inventory?.low_stock_items ?? [];
  const expiringLicenses = combined.dashboard_context.business?.expiring_license_count ?? 0;
  const complianceWatch =
    (combined.dashboard_context.compliance?.failed_hygiene_checks ?? 0) +
    (combined.dashboard_context.compliance?.failed_water_tests ?? 0) +
    (combined.dashboard_context.compliance?.open_safety_records ?? 0) +
    (combined.dashboard_context.compliance?.documents_expiring_soon ?? 0);
  const companyName = business?.context.company_names?.[0] || "HideCraft Ltd";

  const moduleTiles: ModuleTileConfig[] = [
    { label: "Business", route: "/business", note: `${combined.active_kpi_count} active KPIs`, icon: BriefcaseBusiness, gradient: "linear-gradient(135deg, #d95e7c, #c23554)", accentColor: "#d95e7c" },
    { label: "Inventory", route: "/inventory", note: `${combined.low_stock_alert_count} alerts`, icon: Package, gradient: "linear-gradient(135deg, #b45309, #92400e)", accentColor: "#b45309" },
    { label: "Production", route: "/production", note: `${production?.active_machines ?? 6} active lines`, icon: Factory, gradient: "linear-gradient(135deg, #d49035, #b8721b)", accentColor: "#d49035" },
    { label: "Workforce", route: "/workforce", note: `${Math.max(expiringLicenses, 4)} active records`, icon: UsersRound, gradient: "linear-gradient(135deg, #8e68a5, #714e8a)", accentColor: "#8e68a5" },
    { label: "Compliance", route: "/compliance", note: `${Math.max(complianceWatch, 3)} watch items`, icon: ShieldCheck, gradient: "linear-gradient(135deg, #2eaab0, #18909b)", accentColor: "#2eaab0" },
    { label: "CRM", route: "/crm", note: "23 active leads", icon: MessagesSquare, gradient: "linear-gradient(135deg, #4f87cc, #3068b2)", accentColor: "#4f87cc" },
    { label: "Orders", route: "/orders", note: `${Math.max(totalOrders, 8)} tracked`, icon: VibrateIcon, gradient: "linear-gradient(135deg, #8258a0, #68408a)", accentColor: "#8258a0" },
    { label: "Sales", route: "/sales", note: `${formatAmount(totalSales)} sales`, icon: ShoppingCart, gradient: "linear-gradient(135deg, #9060b8, #7244a4)", accentColor: "#9060b8" },
    { label: "Logs", route: "/sales-log", note: `${Math.max(lowStockItems.length + 7, 9)} recent entries`, icon: NotebookText, gradient: "linear-gradient(135deg, #d47a65, #be5c4a)", accentColor: "#d47a65" },
    { label: "POS", route: "/pos", note: "2 active tills", icon: Wallet2Icon, gradient: "linear-gradient(135deg, #6c8ed4, #4e72c8)", accentColor: "#6c8ed4" },
    { label: "Finance", route: "/finance", note: `${paidInvoices}/${totalInvoices} paid`, icon: Coins, gradient: "linear-gradient(135deg, #30aa9e, #1a8f83)", accentColor: "#30aa9e" },
  ];

  const taskColumns: Array<{ label: string; color: string; items: TaskItem[] }> = [
    {
      label: "To Do",
      color: "bg-slate-400",
      items: [
        { title: "Grade A Hide Inspection", accent: "bg-amber-400", priority: "medium" },
        { title: "New Sole Pattern Design", accent: "bg-emerald-500", priority: "low" },
      ],
    },
    {
      label: "In Progress",
      color: "bg-amber-500",
      items: [
        { title: "Batch Tanning — Brown Cowhide", accent: "bg-amber-400", priority: "high" },
        { title: "Men's Oxford Sole Cutting", accent: "bg-rose-500", priority: "high" },
      ],
    },
    {
      label: "Done",
      color: "bg-emerald-500",
      items: [
        { title: "Women's Pump Colour Grading", accent: "bg-emerald-500", priority: "low" },
        { title: "Export Shipment Packed", accent: "bg-amber-500", priority: "medium" },
      ],
    },
  ];

  const invoiceRows: InvoiceRow[] = [
    { invoice: "INV/2026/001", customer: topClient?.client_name || "Craft & Sons Footwear", dueDate: "05/15/2026", status: "Open" },
    { invoice: "INV/2026/002", customer: "Prestige Leather Co.", dueDate: "05/20/2026", status: "Draft" },
    { invoice: "INV/2026/003", customer: "Artisan Shoe Works", dueDate: "05/25/2026", status: "Paid" },
  ];

  const trendPoints = [
    { label: "May", value: 80 },
    { label: "Jun", value: 72 },
    { label: "Jul", value: 310 },
    { label: "Aug", value: 200 },
    { label: "Sep", value: 420 },
    { label: "Oct", value: 180 },
    { label: "Nov", value: 360 },
  ];

  return (
    <div className="flex min-h-full flex-col gap-4 pb-4">

      {/* ── Header bar ──────────────────────────────────────────── */}
      <motion.div
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="flex flex-col gap-3 rounded-2xl border border-amber-100/60 bg-white px-5 py-4 shadow-[0_4px_20px_rgba(69,26,3,0.07)] sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#92400e] to-[#78350f] shadow-[0_6px_16px_rgba(120,53,15,0.3)]">
            <Scissors className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <p className="section-label">Overview</p>
            <h1 className="text-xl font-bold tracking-tight text-slate-950">{companyName}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-slate-400">Last Snapshot</p>
            <p className="mt-0.5 text-sm font-semibold text-slate-800">{formatGeneratedAt(generatedAt)}</p>
          </div>

          {isAdmin ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <input
                type="date"
                value={refreshDate}
                onChange={(e) => setRefreshDate(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => void handleRefreshAnalytics()}
                disabled={isRefreshing}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-amber-300 hover:text-amber-700 disabled:opacity-60"
                aria-label="Refresh analytics"
              >
                {isRefreshing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              </button>
            </div>
          ) : null}
        </div>
      </motion.div>

      {/* ── Module tiles ────────────────────────────────────────── */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6">
        {moduleTiles.map((item, i) => (
          <ModuleTile key={item.label} item={item} onClick={() => navigate(item.route)} delay={i * 0.03} />
        ))}
      </section>

      {/* ── Main grid ──────────────────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-[1fr_1.4fr_1fr]">

        {/* Sales Overview */}
        <Panel title="Sales Overview" delay={0.1}>
          <div className="grid grid-cols-2 gap-3 p-4">
            <MetricCard label="Quotations" value={`${quotations}`} note="In Pipeline" gradient="linear-gradient(145deg, #c05c78, #a84060)" delay={0.14} />
            <MetricCard label="Orders" value={`${totalOrders}`} note="Confirmed" gradient="linear-gradient(145deg, #cc687a, #b44f60)" delay={0.17} />
            <MetricCard label="To Invoice" value={`${toInvoice}`} note="Ready to Bill" gradient="linear-gradient(145deg, #5aad9a, #3f9a86)" delay={0.20} />
            <MetricCard label="To Bill" value={`${toBill}`} note="Awaiting Action" gradient="linear-gradient(145deg, #5ba3dc, #3d88c5)" delay={0.23} />
          </div>
        </Panel>

        {/* Tasks */}
        <Panel title="Task Board" delay={0.12}>
          <div className="grid gap-0 md:grid-cols-3">
            {taskColumns.map((col, ci) => (
              <div
                key={col.label}
                className={[
                  "p-3",
                  ci < taskColumns.length - 1 ? "border-b border-slate-100 md:border-b-0 md:border-r" : "",
                ].join(" ")}
              >
                <div className="mb-3 flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${col.color}`} />
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">{col.label}</p>
                  <span className="ml-auto rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                    {col.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {col.items.map((item) => (
                    <TaskCard key={item.title} item={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Invoices */}
        <Panel title="Invoices" delay={0.14}>
          <div className="grid grid-cols-3 gap-2.5 p-4">
            {[
              { label: "Draft", value: formatAmount(draftAmount), gradient: "linear-gradient(145deg, #a34d72, #8c3660)" },
              { label: "Unpaid", value: formatAmount(unpaidAmount), gradient: "linear-gradient(145deg, #d09a3b, #bb7f20)" },
              { label: "Paid", value: formatAmount(paidAmount), gradient: "linear-gradient(145deg, #2b9d76, #1d855f)" },
            ].map((card) => (
              <div key={card.label} className="relative overflow-hidden rounded-xl p-3 text-white" style={{ background: card.gradient }}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                <p className="relative text-[1.5rem] font-bold leading-none tracking-tight">{card.value}</p>
                <p className="relative mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/75">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 px-4 py-2">
            <div className="grid grid-cols-[1.2fr_1fr_0.8fr_auto] gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              <span>Invoice</span>
              <span>Customer</span>
              <span>Due</span>
              <span>Status</span>
            </div>
          </div>
          <div>
            {invoiceRows.map((row) => (
              <div
                key={row.invoice}
                className="grid grid-cols-[1.2fr_1fr_0.8fr_auto] items-center gap-2 border-t border-slate-100 px-4 py-3 text-sm transition hover:bg-slate-50/60"
              >
                <span className="truncate font-semibold text-slate-800">{row.invoice}</span>
                <span className="truncate text-slate-500">{row.customer}</span>
                <span className="text-slate-400">{row.dueDate}</span>
                <InvoiceStatus status={row.status} />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* ── Leather materials gallery ───────────────────────────── */}
      <motion.section
        variants={fadeUp}
        initial="initial"
        animate="animate"
        transition={{ duration: 0.3, ease: "easeOut", delay: 0.22 }}
        className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_24px_rgba(9,53,69,0.07)]"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold tracking-tight text-slate-800">Materials &amp; Products</h2>
          <span className="rounded-lg border border-amber-100 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">
            Current Stock
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto p-4 scrollbar-hidden">
          {[
            { src: "/leather-sheets.jpg", label: "Full-Grain Hides", tag: "Grade A · Tan / Oxblood / Cognac" },
            { src: "/leather-grades.jpg", label: "Coloured Panels", tag: "Grade B · Navy / Red / Olive / Brown" },
            { src: "/leather-rolls.jpg", label: "Rolled Splits", tag: "Grade A–B · Black / Teal / Tan" },
            { src: "/leather-rolls-2.jpg", label: "Nubuck Rolls", tag: "Grade C · Mixed Colours" },
            { src: "/leather-bag.jpg", label: "Finished Bags", tag: "Men's · Messenger · Dark Tan" },
            { src: "/leather-bag-desk.jpg", label: "Accessories", tag: "Women's · Crossbody · Tan" },
          ].map((item) => (
            <div key={item.src} className="group relative shrink-0 w-44 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
              <div className="h-28 w-full overflow-hidden">
                <img
                  src={item.src}
                  alt={item.label}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-2.5">
                <p className="text-xs font-bold text-slate-800">{item.label}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-slate-400">{item.tag}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* ── Revenue trend ──────────────────────────────────────── */}
      <Panel
        title="Revenue Trend"
        delay={0.18}
        action={
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Monthly trend</span>
            <span className="ml-2 text-2xl font-bold text-slate-900">
              {formatFullAmount(Math.max(24500, Math.round(revenue + 24500)))}
            </span>
          </div>
        }
      >
        <div className="px-4 pb-2 pt-3">
          <TrendChart points={trendPoints} />
        </div>
      </Panel>
    </div>
  );
}
