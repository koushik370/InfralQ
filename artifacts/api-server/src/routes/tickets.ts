import { Router } from "express";
import { db, ticketsTable } from "@workspace/db";
import { eq, ilike, or, and } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

function formatTicket(t: typeof ticketsTable.$inferSelect) {
  return {
    id: t.id,
    ticket_id: t.ticket_id,
    title: t.title,
    description: t.description,
    category: t.category,
    priority: t.priority,
    status: t.status,
    assigned_to: t.assigned_to,
    requester_name: t.requester_name,
    requester_email: t.requester_email,
    resolution_notes: t.resolution_notes,
    resolved_at: t.resolved_at,
    sla_breach: t.sla_breach,
    created_at: t.createdAt?.toISOString() ?? new Date().toISOString(),
    updated_at: t.updatedAt?.toISOString() ?? new Date().toISOString(),
  };
}

// GET /api/tickets
router.get("/tickets", async (req, res) => {
  try {
    const { status, priority, search } = req.query as Record<string, string | undefined>;
    let conditions = [];
    if (status) conditions.push(eq(ticketsTable.status, status));
    if (priority) conditions.push(eq(ticketsTable.priority, priority));
    if (search) {
      conditions.push(
        or(
          ilike(ticketsTable.title, `%${search}%`),
          ilike(ticketsTable.requester_name, `%${search}%`)
        )!
      );
    }
    const rows = conditions.length > 0
      ? await db.select().from(ticketsTable).where(and(...conditions))
      : await db.select().from(ticketsTable);
    res.json(rows.map(formatTicket));
  } catch (err) {
    req.log.error({ err }, "Failed to list tickets");
    res.status(500).json({ error: "Failed to list tickets" });
  }
});

// POST /api/tickets
router.post("/tickets", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(ticketsTable).values({
      ticket_id: body.ticket_id ?? null,
      title: body.title,
      description: body.description ?? null,
      category: body.category ?? "other",
      priority: body.priority ?? "medium",
      status: body.status ?? "open",
      assigned_to: body.assigned_to ?? null,
      requester_name: body.requester_name,
      requester_email: body.requester_email,
      resolution_notes: body.resolution_notes ?? null,
      resolved_at: body.resolved_at ?? null,
      sla_breach: body.sla_breach ?? false,
    }).returning();
    res.status(201).json(formatTicket(row));
  } catch (err) {
    req.log.error({ err }, "Failed to create ticket");
    res.status(500).json({ error: "Failed to create ticket" });
  }
});

// GET /api/tickets/:id
router.get("/tickets/:id", async (req, res) => {
  try {
    const [row] = await db.select().from(ticketsTable).where(eq(ticketsTable.id, Number(req.params.id)));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(formatTicket(row));
  } catch (err) {
    req.log.error({ err }, "Failed to get ticket");
    res.status(500).json({ error: "Failed to get ticket" });
  }
});

// PATCH /api/tickets/:id
router.patch("/tickets/:id", async (req, res) => {
  try {
    const body = req.body;
    const updates: Record<string, unknown> = {};
    const fields = ["title", "description", "category", "priority", "status", "assigned_to", "resolution_notes", "resolved_at", "sla_breach"];
    for (const f of fields) {
      if (f in body) updates[f] = body[f];
    }
    const [row] = await db.update(ticketsTable).set(updates).where(eq(ticketsTable.id, Number(req.params.id))).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(formatTicket(row));
  } catch (err) {
    req.log.error({ err }, "Failed to update ticket");
    res.status(500).json({ error: "Failed to update ticket" });
  }
});

// DELETE /api/tickets/:id
router.delete("/tickets/:id", async (req, res) => {
  try {
    await db.delete(ticketsTable).where(eq(ticketsTable.id, Number(req.params.id)));
    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to delete ticket");
    res.status(500).json({ error: "Failed to delete ticket" });
  }
});

export default router;
