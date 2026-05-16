import { Router } from "express";
import { db, inventoryTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof inventoryTable.$inferSelect) => ({
  ...r,
  quantity: parseFloat(r.quantity as string),
  minQuantity: parseFloat(r.minQuantity as string),
  maxQuantity: r.maxQuantity ? parseFloat(r.maxQuantity as string) : null,
  createdAt: r.createdAt.toISOString(),
});

router.get("/", async (req, res) => {
  try {
    const { warehouseId, lowStock } = req.query as Record<string, string>;
    let rows = await db.select().from(inventoryTable);
    if (warehouseId) rows = rows.filter(r => r.warehouseId === parseInt(warehouseId));
    if (lowStock === "true") rows = rows.filter(r => parseFloat(r.quantity as string) <= parseFloat(r.minQuantity as string));
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const body = { ...req.body };
    body.quantity = String(body.quantity ?? 0);
    body.minQuantity = String(body.minQuantity ?? 10);
    if (body.maxQuantity) body.maxQuantity = String(body.maxQuantity);
    const [r] = await db.insert(inventoryTable).values(body).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(inventoryTable).where(eq(inventoryTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.quantity !== undefined) body.quantity = String(body.quantity);
    if (body.minQuantity !== undefined) body.minQuantity = String(body.minQuantity);
    if (body.maxQuantity !== undefined) body.maxQuantity = String(body.maxQuantity);
    const [r] = await db.update(inventoryTable).set(body).where(eq(inventoryTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(inventoryTable).where(eq(inventoryTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
