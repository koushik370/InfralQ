import { Router } from "express";
import { db, assetsTable } from "@workspace/db";
import { eq, ilike, or, and } from "drizzle-orm";

const router = Router();

type AssetRecord = {
  id: number;
  asset_name: string;
  asset_type: string;
  ip_address: string | null;
  mac_address: string | null;
  os: string | null;
  location: string | null;
  department: string | null;
  assigned_user: string | null;
  status: string;
  purchase_date: string | null;
  warranty_expiry: string | null;
  serial_number: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

const memoryAssets = new Map<number, AssetRecord>();
let nextMemoryId = 1;

function formatAsset(a: any) {
  const createdAt = a.createdAt ?? a.created_at;
  const updatedAt = a.updatedAt ?? a.updated_at;
  return {
    id: a.id,
    asset_name: a.asset_name,
    asset_type: a.asset_type,
    ip_address: a.ip_address,
    mac_address: a.mac_address,
    os: a.os,
    location: a.location,
    department: a.department,
    assigned_user: a.assigned_user,
    status: a.status,
    purchase_date: a.purchase_date,
    warranty_expiry: a.warranty_expiry,
    serial_number: a.serial_number,
    notes: a.notes,
    created_at: createdAt ? new Date(createdAt).toISOString() : new Date().toISOString(),
    updated_at: updatedAt ? new Date(updatedAt).toISOString() : new Date().toISOString(),
  };
}

function isDatabaseUnavailable(err: unknown) {
  if (!err || typeof err !== "object") return false;
  const message = (err as { message?: string }).message ?? "";
  const code = (err as { code?: string }).code;
  return code === "ECONNREFUSED" || code === "ENOTFOUND" || code === "ETIMEDOUT" || /connect/i.test(message) || /database/i.test(message);
}

function listMemoryAssets(filters: { status?: string; asset_type?: string; search?: string }) {
  const { status, asset_type, search } = filters;
  return [...memoryAssets.values()]
    .filter((asset) => {
      if (status && asset.status !== status) return false;
      if (asset_type && asset.asset_type !== asset_type) return false;
      if (search) {
        const needle = search.toLowerCase();
        return (
          asset.asset_name.toLowerCase().includes(needle) ||
          (asset.ip_address ?? "").toLowerCase().includes(needle)
        );
      }
      return true;
    })
    .sort((a, b) => b.id - a.id)
    .map(formatAsset);
}

function createMemoryAsset(body: any) {
  const now = new Date().toISOString();
  const asset: AssetRecord = {
    id: nextMemoryId++,
    asset_name: body.asset_name,
    asset_type: body.asset_type ?? "other",
    ip_address: body.ip_address ?? null,
    mac_address: body.mac_address ?? null,
    os: body.os ?? null,
    location: body.location ?? null,
    department: body.department ?? null,
    assigned_user: body.assigned_user ?? null,
    status: body.status ?? "online",
    purchase_date: body.purchase_date ?? null,
    warranty_expiry: body.warranty_expiry ?? null,
    serial_number: body.serial_number ?? null,
    notes: body.notes ?? null,
    created_at: now,
    updated_at: now,
  };
  memoryAssets.set(asset.id, asset);
  return formatAsset(asset);
}

function updateMemoryAsset(id: number, body: any) {
  const existing = memoryAssets.get(id);
  if (!existing) return null;
  const updated = {
    ...existing,
    ...body,
    updated_at: new Date().toISOString(),
  };
  memoryAssets.set(id, updated);
  return formatAsset(updated);
}

// GET /api/assets
router.get("/assets", async (req, res) => {
  try {
    const { status, asset_type, search } = req.query as Record<string, string | undefined>;
    let conditions = [];
    if (status) conditions.push(eq(assetsTable.status, status));
    if (asset_type) conditions.push(eq(assetsTable.asset_type, asset_type));
    if (search) {
      conditions.push(
        or(
          ilike(assetsTable.asset_name, `%${search}%`),
          ilike(assetsTable.ip_address, `%${search}%`)
        )!
      );
    }
    const rows = conditions.length > 0
      ? await db.select().from(assetsTable).where(and(...conditions))
      : await db.select().from(assetsTable);
    res.json(rows.map(formatAsset));
  } catch (err) {
    if (isDatabaseUnavailable(err)) {
      req.log.warn({ err }, "Database unavailable, serving assets from in-memory store");
      return res.json(listMemoryAssets(req.query as Record<string, string | undefined>));
    }
    req.log.error({ err }, "Failed to list assets");
    res.status(500).json({ error: "Failed to list assets" });
  }
});

// POST /api/assets
router.post("/assets", async (req, res) => {
  try {
    const body = req.body;
    const [row] = await db.insert(assetsTable).values({
      asset_name: body.asset_name,
      asset_type: body.asset_type ?? "other",
      ip_address: body.ip_address ?? null,
      mac_address: body.mac_address ?? null,
      os: body.os ?? null,
      location: body.location ?? null,
      department: body.department ?? null,
      assigned_user: body.assigned_user ?? null,
      status: body.status ?? "online",
      purchase_date: body.purchase_date ?? null,
      warranty_expiry: body.warranty_expiry ?? null,
      serial_number: body.serial_number ?? null,
      notes: body.notes ?? null,
    }).returning();
    res.status(201).json(formatAsset(row));
  } catch (err) {
    if (isDatabaseUnavailable(err)) {
      req.log.warn({ err }, "Database unavailable, storing asset in memory");
      return res.status(201).json(createMemoryAsset(req.body));
    }
    req.log.error({ err }, "Failed to create asset");
    res.status(500).json({ error: "Failed to create asset" });
  }
});

// GET /api/assets/:id
router.get("/assets/:id", async (req, res) => {
  try {
    const [row] = await db.select().from(assetsTable).where(eq(assetsTable.id, Number(req.params.id)));
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(formatAsset(row));
  } catch (err) {
    if (isDatabaseUnavailable(err)) {
      const asset = memoryAssets.get(Number(req.params.id));
      if (!asset) return void res.status(404).json({ error: "Not found" });
      return res.json(formatAsset(asset));
    }
    req.log.error({ err }, "Failed to get asset");
    res.status(500).json({ error: "Failed to get asset" });
  }
});

// PATCH /api/assets/:id
router.patch("/assets/:id", async (req, res) => {
  try {
    const body = req.body;
    const updates: Record<string, unknown> = {};
    const fields = ["asset_name", "asset_type", "ip_address", "mac_address", "os", "location", "department", "assigned_user", "status", "purchase_date", "warranty_expiry", "serial_number", "notes"];
    for (const f of fields) {
      if (f in body) updates[f] = body[f];
    }
    const [row] = await db.update(assetsTable).set(updates).where(eq(assetsTable.id, Number(req.params.id))).returning();
    if (!row) return void res.status(404).json({ error: "Not found" });
    res.json(formatAsset(row));
  } catch (err) {
    if (isDatabaseUnavailable(err)) {
      const updated = updateMemoryAsset(Number(req.params.id), req.body);
      if (!updated) return void res.status(404).json({ error: "Not found" });
      return res.json(updated);
    }
    req.log.error({ err }, "Failed to update asset");
    res.status(500).json({ error: "Failed to update asset" });
  }
});

// DELETE /api/assets/:id
router.delete("/assets/:id", async (req, res) => {
  try {
    await db.delete(assetsTable).where(eq(assetsTable.id, Number(req.params.id)));
    res.status(204).end();
  } catch (err) {
    if (isDatabaseUnavailable(err)) {
      memoryAssets.delete(Number(req.params.id));
      return res.status(204).end();
    }
    req.log.error({ err }, "Failed to delete asset");
    res.status(500).json({ error: "Failed to delete asset" });
  }
});

export default router;
