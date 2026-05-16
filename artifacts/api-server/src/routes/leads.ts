import { Router } from "express";
import { db, leadsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof leadsTable.$inferSelect) => ({
  ...r, value: parseFloat(r.value as string), createdAt: r.createdAt.toISOString()
});

router.get("/", async (req, res) => {
  try {
    const { stage, assignedTo } = req.query as Record<string, string>;
    let rows = await db.select().from(leadsTable);
    if (stage) rows = rows.filter(r => r.stage === stage);
    if (assignedTo) rows = rows.filter(r => r.assignedTo === parseInt(assignedTo));
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const [r] = await db.insert(leadsTable).values({ ...req.body, value: String(req.body.value ?? 0) }).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(leadsTable).where(eq(leadsTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const update: Record<string, unknown> = { ...req.body };
    if (req.body.value !== undefined) update.value = String(req.body.value);
    const [r] = await db.update(leadsTable).set(update).where(eq(leadsTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(leadsTable).where(eq(leadsTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
