import { Router } from "express";
import { db, ticketsTable, assetsTable, incidentsTable, networkScansTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

// GET /api/dashboard/summary
router.get("/dashboard/summary", async (req, res) => {
  try {
    const [tickets, assets, incidents, scans] = await Promise.all([
      db.select().from(ticketsTable),
      db.select().from(assetsTable),
      db.select().from(incidentsTable),
      db.select().from(networkScansTable),
    ]);

    const open_tickets = tickets.filter(t => t.status === "open").length;
    const critical_tickets = tickets.filter(t => t.priority === "critical").length;
    const assets_online = assets.filter(a => a.status === "online").length;
    const active_incidents = incidents.filter(i => i.status === "active").length;

    const ticket_by_status = tickets.reduce<Record<string, number>>((acc, t) => {
      acc[t.status] = (acc[t.status] ?? 0) + 1;
      return acc;
    }, {});

    const ticket_by_priority = tickets.reduce<Record<string, number>>((acc, t) => {
      acc[t.priority] = (acc[t.priority] ?? 0) + 1;
      return acc;
    }, {});

    const asset_by_status = assets.reduce<Record<string, number>>((acc, a) => {
      acc[a.status] = (acc[a.status] ?? 0) + 1;
      return acc;
    }, {});

    const incident_by_status = incidents.reduce<Record<string, number>>((acc, i) => {
      acc[i.status] = (acc[i.status] ?? 0) + 1;
      return acc;
    }, {});

    // Build recent alerts from real data
    const recent_alerts: Array<{type: string; message: string; severity: string; source: string; entity_id: number | null}> = [];

    // Critical open tickets
    tickets
      .filter(t => t.priority === "critical" && t.status === "open")
      .slice(0, 3)
      .forEach(t => {
        recent_alerts.push({
          type: "ticket",
          message: `Critical ticket: ${t.title}`,
          severity: "critical",
          source: "Help Desk",
          entity_id: t.id,
        });
      });

    // Active/investigating incidents
    incidents
      .filter(i => i.status === "active" || i.status === "investigating")
      .slice(0, 3)
      .forEach(i => {
        recent_alerts.push({
          type: "incident",
          message: `${i.severity} Incident: ${i.title}`,
          severity: i.severity === "P1" ? "critical" : i.severity === "P2" ? "high" : "medium",
          source: "Incident Manager",
          entity_id: i.id,
        });
      });

    // Offline assets
    assets
      .filter(a => a.status === "offline")
      .slice(0, 2)
      .forEach(a => {
        recent_alerts.push({
          type: "asset",
          message: `Asset offline: ${a.asset_name}`,
          severity: "high",
          source: "Asset Inventory",
          entity_id: a.id,
        });
      });

    // Maintenance assets
    assets
      .filter(a => a.status === "maintenance")
      .slice(0, 2)
      .forEach(a => {
        recent_alerts.push({
          type: "asset",
          message: `Asset in maintenance: ${a.asset_name}`,
          severity: "medium",
          source: "Asset Inventory",
          entity_id: a.id,
        });
      });

    // High-risk scans
    scans
      .filter(s => s.risk_level === "critical" || s.risk_level === "high")
      .slice(0, 2)
      .forEach(s => {
        recent_alerts.push({
          type: "scan",
          message: `High-risk scan detected on ${s.target} (score: ${s.risk_score})`,
          severity: s.risk_level === "critical" ? "critical" : "high",
          source: "Vulnerability Scanner",
          entity_id: s.id,
        });
      });

    res.json({
      open_tickets,
      critical_tickets,
      assets_online,
      active_incidents,
      total_tickets: tickets.length,
      total_assets: assets.length,
      total_incidents: incidents.length,
      total_scans: scans.length,
      ticket_by_status,
      ticket_by_priority,
      asset_by_status,
      incident_by_status,
      recent_alerts: recent_alerts.slice(0, 8),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    res.status(500).json({ error: "Failed to get dashboard summary" });
  }
});

export default router;
