import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  incident_id: text("incident_id"),
  title: text("title").notNull(),
  severity: text("severity").notNull().default("P3"),
  status: text("status").notNull().default("active"),
  affected_systems: text("affected_systems"),
  impact: text("impact"),
  root_cause: text("root_cause"),
  timeline: text("timeline"),
  assigned_team: text("assigned_team"),
  resolved_at: text("resolved_at"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertIncidentSchema = createInsertSchema(incidentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidentsTable.$inferSelect;
