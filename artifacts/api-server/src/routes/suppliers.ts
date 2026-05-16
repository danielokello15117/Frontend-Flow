import { Router } from "express";
import { db, suppliersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const fmt = (r: typeof suppliersTable.$inferSelect) => ({
  ...r,
  rating: r.rating ? parseFloat(r.rating as string) : null,
  lat: r.lat ? parseFloat(r.lat as string) : null,
  lng: r.lng ? parseFloat(r.lng as string) : null,
  specialties: Array.isArray(r.specialties) ? r.specialties : [],
  createdAt: r.createdAt.toISOString(),
});

router.get("/nearby", async (req, res) => {
  try {
    const rows = await db.select().from(suppliersTable);
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/", async (req, res) => {
  try {
    const { type, location, search } = req.query as Record<string, string>;
    let rows = await db.select().from(suppliersTable);
    if (type) rows = rows.filter(r => r.type === type);
    if (location) rows = rows.filter(r => r.country?.toLowerCase().includes(location.toLowerCase()) || r.city?.toLowerCase().includes(location.toLowerCase()));
    if (search) rows = rows.filter(r => r.name.toLowerCase().includes(search.toLowerCase()));
    return res.json(rows.map(fmt));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.post("/", async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.rating) body.rating = String(body.rating);
    if (body.lat) body.lat = String(body.lat);
    if (body.lng) body.lng = String(body.lng);
    const [r] = await db.insert(suppliersTable).values(body).returning();
    return res.status(201).json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.get("/:id", async (req, res) => {
  try {
    const [r] = await db.select().from(suppliersTable).where(eq(suppliersTable.id, parseInt(req.params.id)));
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.rating) body.rating = String(body.rating);
    if (body.lat) body.lat = String(body.lat);
    if (body.lng) body.lng = String(body.lng);
    const [r] = await db.update(suppliersTable).set(body).where(eq(suppliersTable.id, parseInt(req.params.id))).returning();
    if (!r) return res.status(404).json({ error: "Not found" });
    return res.json(fmt(r));
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await db.delete(suppliersTable).where(eq(suppliersTable.id, parseInt(req.params.id)));
    return res.status(204).send();
  } catch { return res.status(500).json({ error: "Internal server error" }); }
});

export default router;
