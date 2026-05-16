import { Router } from "express";
import { db, ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof ordersTable.$inferSelect) => ({
  ...r,
  total: parseFloat(r.total as string),
  subtotal: parseFloat(r.subtotal as string),
  tax: parseFloat(r.tax as string),
  items: Array.isArray(r.items) ? r.items : [],
  createdAt: r.createdAt.toISOString(),
});

let orderCounter = 1000;

router.get("/", async (req, res) => {
  try {
    const { status, customerId } = req.query as Record<string, string>;
    let rows = await db.select().from(ordersTable);
    if (status) rows = rows.filter(r => r.status === status);
    if (customerId) rows = rows.filter(r => r.customerId === parseInt(customerId));
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const items = req.body.items ?? [];
    const subtotal = items.reduce((s: number, i: { total: number }) => s + (i.total || 0), 0);
    const tax = subtotal * 0.16;
    const total = subtotal + tax;
    orderCounter++;
    const [r] = await db.insert(ordersTable).values({
      ...req.body,
      orderNumber: `ORD-${orderCounter}`,
      customerName: req.body.customerName ?? "",
      subtotal: String(subtotal),
      tax: String(tax),
      total: String(total),
    }).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(ordersTable).where(eq(ordersTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const [r] = await db.update(ordersTable).set(req.body).where(eq(ordersTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(ordersTable).where(eq(ordersTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
