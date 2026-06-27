import { Router } from "express";
import { db, incidentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

function formatIncident(i: typeof incidentsTable.$inferSelect) {
  return {
    id: i.id,
    incident_id: i.incident_id,
    title: i.title,
    severity: i.severity,
    status: i.status,
    affected_systems: i.affected_systems,
    impact: i.impact,
    root_cause: i.root_cause,
    timeline: i.timeline,
    assigned_team: i.assigned_team,
    resolved_at: i.resolved_at,
    created_at: i.createdAt?.toISOString() ?? new Date().toISOString(),
    updated_at: i.updatedAt?.toISOString() ?? new Date().toISOString(),
  };
}

// GET /api/incidents
router.get("/incidents", async (req, res) => {
  try {
    const { status, severity } = req.query as Record<string, string | undefined>;
    let conditions = [];
    if (status) conditions.push(eq(incidentsTable.status, status));
    if (severity) conditions.push(eq(incidentsTable.severity, severity));
    const rows = conditions.length > 0
      ? await db.select().from(incidentsTable).where(and(...conditions))
      : await db.select().from(incidentsTable);
    res.json(rows.map(formatIncident));
  } catch (err) {
    req.log.error({ err }, "Failed to list incidents");
    res.status(500).json({ error: "Failed to list incidents" });
  }
});

// POST /api/incidents
router.post("/incidents", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(incidentsTable).values({
      incident_id: body.incident_id ?? null,
      title: body.title,
      severity: body.severity ?? "P3",
      status: body.status ?? "active",
      affected_systems: body.affected_systems ?? null,
      impact: body.impact ?? null,
      root_cause: body.root_cause ?? null,
      timeline: body.timeline ?? null,
      assigned_team: body.assigned_team ?? null,
      resolved_at: body.resolved_at ?? null,
    }).returning();
    res.status(201).json(formatIncident(row));
  } catch (err) {
    req.log.error({ err }, "Failed to create incident");
    res.status(500).json({ error: "Failed to create incident" });
  }
});

// GET /api/incidents/:id
router.get("/incidents/:id", async (req, res) => {
  try {
    const [row] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, Number(req.params.id)));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(formatIncident(row));
  } catch (err) {
    req.log.error({ err }, "Failed to get incident");
    res.status(500).json({ error: "Failed to get incident" });
  }
});

// PATCH /api/incidents/:id
router.patch("/incidents/:id", async (req, res) => {
  try {
    const body = req.body;
    const updates: Record<string, unknown> = {};
    const fields = ["title", "severity", "status", "affected_systems", "impact", "root_cause", "timeline", "assigned_team", "resolved_at"];
    for (const f of fields) {
      if (f in body) updates[f] = body[f];
    }
    const [row] = await db.update(incidentsTable).set(updates).where(eq(incidentsTable.id, Number(req.params.id))).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(formatIncident(row));
  } catch (err) {
    req.log.error({ err }, "Failed to update incident");
    res.status(500).json({ error: "Failed to update incident" });
  }
});

// DELETE /api/incidents/:id
router.delete("/incidents/:id", async (req, res) => {
  try {
    await db.delete(incidentsTable).where(eq(incidentsTable.id, Number(req.params.id)));
    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to delete incident");
    res.status(500).json({ error: "Failed to delete incident" });
  }
});

export default router;
