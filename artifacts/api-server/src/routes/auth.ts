import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const users = await db.select().from(usersTable).where(eq(usersTable.email, email));
    const user = users[0];
    if (!user || user.password !== password) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = Buffer.from(`${user.id}:${user.email}:${Date.now()}`).toString("base64");
    return res.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role, tenantId: user.tenantId, avatar: user.avatar, createdAt: user.createdAt.toISOString() },
      token,
    });
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", async (_req, res) => {
  return res.json({ success: true });
});

router.get("/me", async (req, res) => {
  try {
    const auth = req.headers.authorization;
    if (!auth) return res.status(401).json({ error: "Unauthorized" });
    const token = auth.replace("Bearer ", "");
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [idStr] = decoded.split(":");
    const id = parseInt(idStr, 10);
    if (isNaN(id)) return res.status(401).json({ error: "Invalid token" });
    const users = await db.select().from(usersTable).where(eq(usersTable.id, id));
    const user = users[0];
    if (!user) return res.status(401).json({ error: "User not found" });
    return res.json({ id: user.id, email: user.email, name: user.name, role: user.role, tenantId: user.tenantId, avatar: user.avatar, createdAt: user.createdAt.toISOString() });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
