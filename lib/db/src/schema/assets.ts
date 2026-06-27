import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const assetsTable = pgTable("assets", {
  id: serial("id").primaryKey(),
  asset_name: text("asset_name").notNull(),
  asset_type: text("asset_type").notNull().default("other"),
  ip_address: text("ip_address"),
  mac_address: text("mac_address"),
  os: text("os"),
  location: text("location"),
  department: text("department"),
  assigned_user: text("assigned_user"),
  status: text("status").notNull().default("online"),
  purchase_date: text("purchase_date"),
  warranty_expiry: text("warranty_expiry"),
  serial_number: text("serial_number"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAssetSchema = createInsertSchema(assetsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAsset = z.infer<typeof insertAssetSchema>;
export type Asset = typeof assetsTable.$inferSelect;
