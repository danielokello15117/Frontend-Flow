import { Router } from "express";
import { db, automationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof automationsTable.$inferSelect) => ({ ...r, createdAt: r.createdAt.toISOString() });

router.get("/", async (_req, res) => {
  try {
    const rows = await db.select().from(automationsTable);
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const [r] = await db.insert(automationsTable).values({ ...req.body, runCount: 0, isActive: req.body.isActive ?? true }).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(automationsTable).where(eq(automationsTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const [r] = await db.update(automationsTable).set(req.body).where(eq(automationsTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(automationsTable).where(eq(automationsTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
