import { Router } from "express";
import { db, meetingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof meetingsTable.$inferSelect) => ({
  ...r, attendees: Array.isArray(r.attendees) ? r.attendees : [], createdAt: r.createdAt.toISOString()
});

router.get("/", async (req, res) => {
  try {
    const { upcoming } = req.query as Record<string, string>;
    let rows = await db.select().from(meetingsTable);
    if (upcoming === "true") rows = rows.filter(r => r.status === "scheduled");
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const [r] = await db.insert(meetingsTable).values({ ...req.body, status: req.body.status ?? "scheduled" }).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(meetingsTable).where(eq(meetingsTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const [r] = await db.update(meetingsTable).set(req.body).where(eq(meetingsTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(meetingsTable).where(eq(meetingsTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
