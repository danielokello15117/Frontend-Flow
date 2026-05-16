import { Router } from "express";
import { db, tenantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof tenantsTable.$inferSelect) => ({ ...r, createdAt: r.createdAt.toISOString() });

router.get("/", async (_req, res) => {
  try {
    const rows = await db.select().from(tenantsTable);
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const [r] = await db.insert(tenantsTable).values({ ...req.body, userCount: 1 }).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(tenantsTable).where(eq(tenantsTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const [r] = await db.update(tenantsTable).set(req.body).where(eq(tenantsTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(tenantsTable).where(eq(tenantsTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
