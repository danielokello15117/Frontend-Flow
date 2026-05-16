import { pgTable, serial, text, integer, numeric, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const supplyChainNodesTable = pgTable("supply_chain_nodes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  country: text("country").notNull(),
  city: text("city"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  status: text("status").notNull().default("active"),
  capacity: integer("capacity"),
  certifications: jsonb("certifications").$type<string[]>().default([]),
  description: text("description"),
  lat: numeric("lat", { precision: 10, scale: 7 }),
  lng: numeric("lng", { precision: 10, scale: 7 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSupplyChainNodeSchema = createInsertSchema(supplyChainNodesTable).omit({ id: true, createdAt: true });
export type InsertSupplyChainNode = z.infer<typeof insertSupplyChainNodeSchema>;
export type SupplyChainNode = typeof supplyChainNodesTable.$inferSelect;
