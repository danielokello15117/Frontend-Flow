import { Router } from "express";
import { db } from "@workspace/db";
import { customersTable, ordersTable, productsTable, leadsTable, invoicesTable, inventoryTable, meetingsTable, activitiesTable } from "@workspace/db";
import { sql, count } from "drizzle-orm";

const router = Router();

router.get("/summary", async (_req, res) => {
  try {
    const [customers] = await db.select({ count: count() }).from(customersTable);
    const [orders] = await db.select({ count: count(), total: sql<string>`coalesce(sum(total::numeric), 0)` }).from(ordersTable);
    const [products] = await db.select({ count: count() }).from(productsTable);
    const [leads] = await db.select({ count: count() }).from(leadsTable);
    const [pending] = await db.select({ count: count() }).from(invoicesTable).where(sql`status = 'pending'`);
    const [lowStock] = await db.select({ count: count() }).from(inventoryTable).where(sql`quantity::numeric <= min_quantity::numeric`);
    const [upcoming] = await db.select({ count: count() }).from(meetingsTable).where(sql`status = 'scheduled'`);
    return res.json({
      totalRevenue: parseFloat(orders.total ?? "0"),
      totalOrders: orders.count,
      totalCustomers: customers.count,
      totalProducts: products.count,
      pendingInvoices: pending.count,
      activeLeads: leads.count,
      lowStockItems: lowStock.count,
      upcomingMeetings: upcoming.count,
      revenueGrowth: 12.5,
      orderGrowth: 8.3,
    });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/recent-activity", async (_req, res) => {
  try {
    const activities = await db.select().from(activitiesTable).orderBy(sql`created_at desc`).limit(20);
    return res.json(activities.map(a => ({
      id: a.id, type: a.type, description: a.description,
      entityType: a.entityType, entityId: a.entityId, user: a.user,
      createdAt: a.createdAt.toISOString(),
    })));
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/pipeline", async (_req, res) => {
  try {
    const stages = await db.select({
      stage: leadsTable.stage,
      count: count(),
      value: sql<string>`coalesce(sum(value::numeric), 0)`,
    }).from(leadsTable).groupBy(leadsTable.stage);

    const stageOrder = ["new", "qualified", "proposal", "negotiation", "won", "lost"];
    const sorted = stageOrder.map(s => {
      const found = stages.find(st => st.stage === s);
      return { name: s.charAt(0).toUpperCase() + s.slice(1), count: found?.count ?? 0, value: parseFloat(found?.value ?? "0") };
    });
    const totalValue = sorted.reduce((sum, s) => sum + s.value, 0);
    return res.json({ stages: sorted, totalValue });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
