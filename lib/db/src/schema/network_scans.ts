import { pgTable, text, serial, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const networkScansTable = pgTable("network_scans", {
  id: serial("id").primaryKey(),
  target: text("target").notNull(),
  scan_type: text("scan_type").notNull().default("domain"),
  risk_score: real("risk_score").notNull().default(0),
  risk_level: text("risk_level").notNull().default("safe"),
  open_ports_json: text("open_ports_json"),
  vulnerabilities_json: text("vulnerabilities_json"),
  services_json: text("services_json"),
  summary: text("summary"),
  total_vulnerabilities: integer("total_vulnerabilities"),
  critical_count: integer("critical_count"),
  high_count: integer("high_count"),
  medium_count: integer("medium_count"),
  low_count: integer("low_count"),
  dns_info: text("dns_info"),
  ssl_info: text("ssl_info"),
  whois_info: text("whois_info"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertNetworkScanSchema = createInsertSchema(networkScansTable).omit({ id: true, createdAt: true });
export type InsertNetworkScan = z.infer<typeof insertNetworkScanSchema>;
export type NetworkScan = typeof networkScansTable.$inferSelect;
