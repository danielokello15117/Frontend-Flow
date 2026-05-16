import { Router } from "express";
import { db, coursesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof coursesTable.$inferSelect) => ({
  ...r, tags: Array.isArray(r.tags) ? r.tags : [], createdAt: r.createdAt.toISOString()
});

router.get("/", async (req, res) => {
  try {
    const { category, level } = req.query as Record<string, string>;
    let rows = await db.select().from(coursesTable);
    if (category) rows = rows.filter(r => r.category === category);
    if (level) rows = rows.filter(r => r.level === level);
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const [r] = await db.insert(coursesTable).values({ ...req.body, enrolledCount: 0, completedCount: 0 }).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(coursesTable).where(eq(coursesTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const [r] = await db.update(coursesTable).set(req.body).where(eq(coursesTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(coursesTable).where(eq(coursesTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
