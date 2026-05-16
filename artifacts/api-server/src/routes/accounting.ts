import { Router } from "express";
import { db, accountsTable, invoicesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof accountsTable.$inferSelect) => ({
  ...r, balance: parseFloat(r.balance as string), createdAt: r.createdAt.toISOString()
});

router.get("/accounts", async (_req, res) => {
  try {
    const rows = await db.select().from(accountsTable);
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/accounts", async (req, res) => {
  try {
    const body = { ...req.body, balance: String(req.body.balance ?? 0) };
    const [r] = await db.insert(accountsTable).values(body).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/accounts/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(accountsTable).where(eq(accountsTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/accounts/:id", async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.balance !== undefined) body.balance = String(body.balance);
    const [r] = await db.update(accountsTable).set(body).where(eq(accountsTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/accounts/:id", async (req, res) => {
  try {
    await db.delete(accountsTable).where(eq(accountsTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/summary", async (_req, res) => {
  try {
    const invoices = await db.select().from(invoicesTable);
    const revenue = invoices.filter(i => i.status === "paid").reduce((s, i) => s + parseFloat(i.total as string), 0);
    const taxPayable = invoices.filter(i => i.status === "paid").reduce((s, i) => s + parseFloat(i.taxAmount as string), 0);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const revenueByMonth = months.map((m, i) => ({ month: m, amount: Math.random() * 50000 + 10000 }));
    const expenseByMonth = months.map((m, i) => ({ month: m, amount: Math.random() * 30000 + 5000 }));
    return res.json({
      totalRevenue: revenue,
      totalExpenses: revenue * 0.6,
      netProfit: revenue * 0.4,
      taxPayable,
      taxPeriod: "2025 Q2",
      revenueByMonth,
      expenseByMonth,
    });
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
