import { Router } from "express";
import { db, supplyChainNodesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof supplyChainNodesTable.$inferSelect) => ({
  ...r,
  lat: r.lat ? parseFloat(r.lat as string) : null,
  lng: r.lng ? parseFloat(r.lng as string) : null,
  certifications: Array.isArray(r.certifications) ? r.certifications : [],
  createdAt: r.createdAt.toISOString(),
});

router.get("/nodes", async (req, res) => {
  try {
    const { type } = req.query as Record<string, string>;
    let rows = await db.select().from(supplyChainNodesTable);
    if (type) rows = rows.filter(r => r.type === type);
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/nodes", async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.lat) body.lat = String(body.lat);
    if (body.lng) body.lng = String(body.lng);
    const [r] = await db.insert(supplyChainNodesTable).values(body).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/nodes/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(supplyChainNodesTable).where(eq(supplyChainNodesTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/nodes/:id", async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.lat) body.lat = String(body.lat);
    if (body.lng) body.lng = String(body.lng);
    const [r] = await db.update(supplyChainNodesTable).set(body).where(eq(supplyChainNodesTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/nodes/:id", async (req, res) => {
  try {
    await db.delete(supplyChainNodesTable).where(eq(supplyChainNodesTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
