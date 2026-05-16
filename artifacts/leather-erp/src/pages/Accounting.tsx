import { useGetAccountingSummary, useListAccounts } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, Calculator } from "lucide-react";

const ACCOUNT_TYPE_COLORS: Record<string, string> = {
  asset: "bg-blue-100 text-blue-700",
  liability: "bg-red-100 text-red-700",
  equity: "bg-purple-100 text-purple-700",
  revenue: "bg-green-100 text-green-700",
  expense: "bg-orange-100 text-orange-700",
};

export default function Accounting() {
  const { data: summary, isLoading: loadSummary } = useGetAccountingSummary();
  const { data: accounts, isLoading: loadAccounts } = useListAccounts();

  const chartData = (summary?.revenueByMonth ?? []).map((r: { month: string; amount: number }, i: number) => ({
    month: r.month,
    revenue: Math.round(r.amount),
    expenses: Math.round((summary?.expenseByMonth ?? [])[i]?.amount ?? 0),
  }));

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Accounting & Finance</h1>
        <p className="text-muted-foreground text-sm mt-1">Financial overview and chart of accounts</p>
      </div>

      {loadSummary ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-green-50 border border-green-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2"><TrendingUp size={16} className="text-green-600" /><span className="text-xs text-green-700 font-medium">Revenue</span></div>
            <p className="text-2xl font-bold text-green-700">${summary.totalRevenue?.toLocaleString()}</p>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2"><TrendingDown size={16} className="text-red-600" /><span className="text-xs text-red-700 font-medium">Expenses</span></div>
            <p className="text-2xl font-bold text-red-700">${summary.totalExpenses?.toLocaleString()}</p>
          </div>
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2"><DollarSign size={16} className="text-primary" /><span className="text-xs text-primary font-medium">Net Profit</span></div>
            <p className="text-2xl font-bold text-primary">${summary.netProfit?.toLocaleString()}</p>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2"><Calculator size={16} className="text-amber-600" /><span className="text-xs text-amber-700 font-medium">Tax Payable</span></div>
            <p className="text-2xl font-bold text-amber-700">${summary.taxPayable?.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{summary.taxPeriod}</p>
          </div>
        </div>
      )}

      {chartData.length > 0 && (
        <div className="bg-card border border-card-border rounded-xl p-5">
          <h3 className="font-semibold text-foreground text-sm mb-4">Revenue vs Expenses (2025)</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} tickFormatter={(v: number) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} formatter={(v: number) => [`$${v.toLocaleString()}`, ""]} />
              <Legend />
              <Bar dataKey="revenue" name="Revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div>
        <h2 className="font-semibold text-foreground text-sm mb-4 uppercase tracking-wide text-muted-foreground">Chart of Accounts</h2>
        {loadAccounts ? (
          <div className="space-y-2">{[...Array(8)].map((_, i) => <div key={i} className="h-12 bg-muted rounded-lg animate-pulse" />)}</div>
        ) : (
          <div className="bg-card border border-card-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Code</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Account Name</th>
                  <th className="text-left px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Type</th>
                  <th className="text-right px-4 py-3 text-muted-foreground font-medium text-xs uppercase">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(accounts ?? []).map(acct => (
                  <tr key={acct.id} className="hover:bg-muted/30 transition-colors" data-testid={`account-row-${acct.id}`}>
                    <td className="px-4 py-3"><span className="font-mono text-xs font-semibold text-foreground">{acct.code}</span></td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground text-sm">{acct.name}</p>
                      {acct.description && <p className="text-muted-foreground text-xs">{acct.description}</p>}
                    </td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ACCOUNT_TYPE_COLORS[acct.type ?? ""] ?? "bg-muted text-muted-foreground"}`}>{acct.type}</span></td>
                    <td className="px-4 py-3 text-right"><p className={`font-bold ${(acct.balance ?? 0) >= 0 ? "text-foreground" : "text-red-600"}`}>${(acct.balance ?? 0).toLocaleString()}</p></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
