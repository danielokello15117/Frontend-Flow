import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, sql, count } from "drizzle-orm";

const router = Router();

router.get("/stats", async (_req, res) => {
  try {
    const byCategory = await db.select({ name: productsTable.category, count: count(), value: sql<string>`coalesce(sum(price::numeric * stock_quantity), 0)` }).from(productsTable).groupBy(productsTable.category);
    const byGrade = await db.select({ name: productsTable.grade, count: count(), value: sql<string>`coalesce(sum(price::numeric * stock_quantity), 0)` }).from(productsTable).groupBy(productsTable.grade);
    const [total] = await db.select({ value: sql<string>`coalesce(sum(price::numeric * stock_quantity), 0)` }).from(productsTable);
    return res.json({
      byCategory: byCategory.map(r => ({ name: r.name, count: r.count, value: parseFloat(r.value) })),
      byGrade: byGrade.map(r => ({ name: r.name, count: r.count, value: parseFloat(r.value) })),
      totalValue: parseFloat(total.value ?? "0"),
    });
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/", async (req, res) => {
  try {
    const { category, grade, gender, color } = req.query as Record<string, string>;
    let q = db.select().from(productsTable);
    const rows = await q;
    const filtered = rows.filter(r =>
      (!category || r.category === category) &&
      (!grade || r.grade === grade) &&
      (!gender || r.gender === gender) &&
      (!color || r.color === color)
    );
    return res.json(filtered.map(r => ({ ...r, price: parseFloat(r.price as string), createdAt: r.createdAt.toISOString() })));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const [p] = await db.insert(productsTable).values({ ...req.body, price: String(req.body.price), stockQuantity: req.body.stockQuantity ?? 0 }).returning();
    return res.status(201).json({ ...p, price: parseFloat(p.price as string), createdAt: p.createdAt.toISOString() });
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [p] = await db.select().from(productsTable).where(eq(productsTable.id, parseInt(req.params.id)));
    if (!p) return res.status(404).json({ error: "Not found" });
    return res.json({ ...p, price: parseFloat(p.price as string), createdAt: p.createdAt.toISOString() });
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const update: Record<string, unknown> = { ...req.body };
    if (req.body.price !== undefined) update.price = String(req.body.price);
    const [p] = await db.update(productsTable).set(update).where(eq(productsTable.id, parseInt(req.params.id))).returning();
    if (!p) return res.status(404).json({ error: "Not found" });
    return res.json({ ...p, price: parseFloat(p.price as string), createdAt: p.createdAt.toISOString() });
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(productsTable).where(eq(productsTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
