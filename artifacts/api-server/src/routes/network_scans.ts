import { Router } from "express";
import { db, networkScansTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function formatScan(s: typeof networkScansTable.$inferSelect) {
  return {
    id: s.id,
    target: s.target,
    scan_type: s.scan_type,
    risk_score: s.risk_score,
    risk_level: s.risk_level,
    open_ports_json: s.open_ports_json,
    vulnerabilities_json: s.vulnerabilities_json,
    services_json: s.services_json,
    summary: s.summary,
    total_vulnerabilities: s.total_vulnerabilities,
    critical_count: s.critical_count,
    high_count: s.high_count,
    medium_count: s.medium_count,
    low_count: s.low_count,
    dns_info: s.dns_info,
    ssl_info: s.ssl_info,
    whois_info: s.whois_info,
    created_at: s.createdAt?.toISOString() ?? new Date().toISOString(),
  };
}

// GET /api/network-scans
router.get("/network-scans", async (req, res) => {
  try {
    const rows = await db.select().from(networkScansTable).orderBy(networkScansTable.createdAt);
    res.json(rows.map(formatScan).reverse());
  } catch (err) {
    req.log.error({ err }, "Failed to list network scans");
    res.status(500).json({ error: "Failed to list network scans" });
  }
});

// POST /api/network-scans
router.post("/network-scans", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(networkScansTable).values({
      target: body.target,
      scan_type: body.scan_type ?? "domain",
      risk_score: body.risk_score ?? 0,
      risk_level: body.risk_level ?? "safe",
      open_ports_json: body.open_ports_json ?? null,
      vulnerabilities_json: body.vulnerabilities_json ?? null,
      services_json: body.services_json ?? null,
      summary: body.summary ?? null,
      total_vulnerabilities: body.total_vulnerabilities ?? null,
      critical_count: body.critical_count ?? null,
      high_count: body.high_count ?? null,
      medium_count: body.medium_count ?? null,
      low_count: body.low_count ?? null,
      dns_info: body.dns_info ?? null,
      ssl_info: body.ssl_info ?? null,
      whois_info: body.whois_info ?? null,
    }).returning();
    res.status(201).json(formatScan(row));
  } catch (err) {
    req.log.error({ err }, "Failed to create network scan");
    res.status(500).json({ error: "Failed to create network scan" });
  }
});

// GET /api/network-scans/:id
router.get("/network-scans/:id", async (req, res) => {
  try {
    const [row] = await db.select().from(networkScansTable).where(eq(networkScansTable.id, Number(req.params.id)));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(formatScan(row));
  } catch (err) {
    req.log.error({ err }, "Failed to get network scan");
    res.status(500).json({ error: "Failed to get network scan" });
  }
});

// DELETE /api/network-scans/:id
router.delete("/network-scans/:id", async (req, res) => {
  try {
    await db.delete(networkScansTable).where(eq(networkScansTable.id, Number(req.params.id)));
    res.status(204).end();
  } catch (err) {
    req.log.error({ err }, "Failed to delete network scan");
    res.status(500).json({ error: "Failed to delete network scan" });
  }
});

export default router;
