import { Router } from "express";
import { db, invoicesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof invoicesTable.$inferSelect) => ({
  ...r,
  subtotal: parseFloat(r.subtotal as string),
  taxRate: parseFloat(r.taxRate as string),
  taxAmount: parseFloat(r.taxAmount as string),
  total: parseFloat(r.total as string),
  items: Array.isArray(r.items) ? r.items : [],
  createdAt: r.createdAt.toISOString(),
});

let invCounter = 1000;

router.get("/summary", async (_req, res) => {
  try {
    const rows = await db.select().from(invoicesTable);
    const paid = rows.filter(r => r.status === "paid").reduce((s, r) => s + parseFloat(r.total as string), 0);
    const pending = rows.filter(r => r.status === "pending").reduce((s, r) => s + parseFloat(r.total as string), 0);
    const overdue = rows.filter(r => r.status === "overdue").reduce((s, r) => s + parseFloat(r.total as string), 0);
    const draft = rows.filter(r => r.status === "draft").reduce((s, r) => s + parseFloat(r.total as string), 0);
    return res.json({ totalPaid: paid, totalPending: pending, totalOverdue: overdue, totalDraft: draft, count: rows.length });
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/", async (req, res) => {
  try {
    const { status, type } = req.query as Record<string, string>;
    let rows = await db.select().from(invoicesTable);
    if (status) rows = rows.filter(r => r.status === status);
    if (type) rows = rows.filter(r => r.type === type);
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const items = req.body.items ?? [];
    const subtotal = items.reduce((s: number, i: { total: number }) => s + (i.total || 0), 0);
    const taxRate = req.body.taxRate ?? 16;
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;
    invCounter++;
    const [r] = await db.insert(invoicesTable).values({
      ...req.body,
      invoiceNumber: `INV-${invCounter}`,
      customerName: req.body.customerName ?? "",
      subtotal: String(subtotal),
      taxRate: String(taxRate),
      taxAmount: String(taxAmount),
      total: String(total),
      status: req.body.status ?? "draft",
    }).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const [r] = await db.update(invoicesTable).set(req.body).where(eq(invoicesTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(invoicesTable).where(eq(invoicesTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
