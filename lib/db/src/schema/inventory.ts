import { pgTable, serial, text, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const inventoryTable = pgTable("inventory", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull().default(""),
  quantity: numeric("quantity", { precision: 12, scale: 2 }).notNull().default("0"),
  unit: text("unit").notNull().default("piece"),
  warehouseId: integer("warehouse_id").notNull().default(1),
  warehouseName: text("warehouse_name").notNull().default("Main Warehouse"),
  minQuantity: numeric("min_quantity", { precision: 12, scale: 2 }).notNull().default("10"),
  maxQuantity: numeric("max_quantity", { precision: 12, scale: 2 }),
  location: text("location"),
  batchNumber: text("batch_number"),
  expiryDate: text("expiry_date"),
  tenantId: integer("tenant_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInventorySchema = createInsertSchema(inventoryTable).omit({ id: true, createdAt: true });
export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type InventoryItem = typeof inventoryTable.$inferSelect;
