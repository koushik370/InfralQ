import { useState } from "react";
import { Monitor, Server, Network, Shield, Cloud, HardDrive, Printer, Plus, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useListAssets, useCreateAsset, useUpdateAsset, useDeleteAsset, getListAssetsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Layout } from "@/components/Layout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Asset } from "@workspace/api-client-react";

const ASSET_TYPES = ["server", "workstation", "laptop", "switch", "router", "firewall", "cloud_instance", "storage", "printer", "other"];
const STATUSES = ["online", "offline", "maintenance", "decommissioned"];

const typeIcon: Record<string, React.ReactNode> = {
  server: <Server className="w-5 h-5" />,
  workstation: <Monitor className="w-5 h-5" />,
  laptop: <Monitor className="w-5 h-5" />,
  switch: <Network className="w-5 h-5" />,
  router: <Network className="w-5 h-5" />,
  firewall: <Shield className="w-5 h-5" />,
  cloud_instance: <Cloud className="w-5 h-5" />,
  storage: <HardDrive className="w-5 h-5" />,
  printer: <Printer className="w-5 h-5" />,
  other: <Server className="w-5 h-5" />,
};

const statusBadge: Record<string, string> = {
  online: "bg-green-500/20 text-green-300 border-green-500/30",
  offline: "bg-red-500/20 text-red-300 border-red-500/30",
  maintenance: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  decommissioned: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

const typeIconColor: Record<string, string> = {
  server: "text-cyan-400 bg-cyan-500/10",
  workstation: "text-blue-400 bg-blue-500/10",
  laptop: "text-blue-400 bg-blue-500/10",
  switch: "text-purple-400 bg-purple-500/10",
  router: "text-purple-400 bg-purple-500/10",
  firewall: "text-red-400 bg-red-500/10",
  cloud_instance: "text-sky-400 bg-sky-500/10",
  storage: "text-indigo-400 bg-indigo-500/10",
  printer: "text-gray-400 bg-gray-500/10",
  other: "text-gray-400 bg-gray-500/10",
};

function AssetForm({ initial, onSave, onClose, loading }: {
  initial?: Partial<Asset>;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<{
    asset_name: string; asset_type: string; ip_address: string; mac_address: string;
    os: string; location: string; department: string; assigned_user: string;
    status: string; serial_number: string; purchase_date: string; warranty_expiry: string; notes: string;
  }>({
    asset_name: initial?.asset_name ?? "",
    asset_type: initial?.asset_type ?? "server",
    ip_address: initial?.ip_address ?? "",
    mac_address: initial?.mac_address ?? "",
    os: initial?.os ?? "",
    location: initial?.location ?? "",
    department: initial?.department ?? "",
    assigned_user: initial?.assigned_user ?? "",
    status: initial?.status ?? "online",
    serial_number: initial?.serial_number ?? "",
    purchase_date: initial?.purchase_date ?? "",
    warranty_expiry: initial?.warranty_expiry ?? "",
    notes: initial?.notes ?? "",
  });

  return (
    <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Asset Name *</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.asset_name} onChange={e => setForm(f => ({ ...f, asset_name: e.target.value }))} placeholder="e.g. WEB-SRV-01" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Type</label>
          <Select value={form.asset_type} onValueChange={v => setForm(f => ({ ...f, asset_type: v }))}>
            <SelectTrigger className="bg-gray-800/60 border-gray-700 text-white text-sm h-9"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">{ASSET_TYPES.map(t => <SelectItem key={t} value={t} className="text-white capitalize">{t.replace("_", " ")}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Status</label>
          <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
            <SelectTrigger className="bg-gray-800/60 border-gray-700 text-white text-sm h-9"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">{STATUSES.map(s => <SelectItem key={s} value={s} className="text-white capitalize">{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">IP Address</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.ip_address} onChange={e => setForm(f => ({ ...f, ip_address: e.target.value }))} placeholder="192.168.1.10" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">OS</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.os} onChange={e => setForm(f => ({ ...f, os: e.target.value }))} placeholder="Ubuntu 22.04" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Department</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="IT Infrastructure" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Location</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Data Center - Rack A1" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Assigned User</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.assigned_user} onChange={e => setForm(f => ({ ...f, assigned_user: e.target.value }))} placeholder="User name" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Serial Number</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.serial_number} onChange={e => setForm(f => ({ ...f, serial_number: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Purchase Date</label>
          <input type="date" className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.purchase_date} onChange={e => setForm(f => ({ ...f, purchase_date: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Warranty Expiry</label>
          <input type="date" className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500"
            value={form.warranty_expiry} onChange={e => setForm(f => ({ ...f, warranty_expiry: e.target.value }))} />
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Notes</label>
          <textarea className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-green-500 resize-none"
            rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={() => onSave(form)} disabled={loading || !form.asset_name}
          className="flex-1 py-2 rounded-lg bg-green-500 hover:bg-green-400 disabled:opacity-40 text-black font-semibold text-sm transition-colors">
          {loading ? "Saving..." : "Save Asset"}
        </button>
        <button onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 hover:text-white text-sm transition-colors">Cancel</button>
      </div>
    </div>
  );
}

export function Assets() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [selected, setSelected] = useState<Asset | null>(null);

  const { data: assets = [], isLoading } = useListAssets();
  const createAsset = useCreateAsset();
  const updateAsset = useUpdateAsset();
  const deleteAsset = useDeleteAsset();

  const invalidate = () => qc.invalidateQueries({ queryKey: getListAssetsQueryKey() });

  const filtered = assets.filter(a => {
    const matchStatus = statusFilter === "all" || a.status === statusFilter;
    const matchSearch = !search || a.asset_name.toLowerCase().includes(search.toLowerCase()) || (a.ip_address ?? "").includes(search) || (a.department ?? "").toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    online: assets.filter(a => a.status === "online").length,
    offline: assets.filter(a => a.status === "offline").length,
    maintenance: assets.filter(a => a.status === "maintenance").length,
    decommissioned: assets.filter(a => a.status === "decommissioned").length,
  };

  const handleSave = (data: Record<string, unknown>) => {
    if (modalMode === "create") {
      createAsset.mutate({ data: data as never }, { onSuccess: () => { invalidate(); setModalMode(null); } });
    } else if (selected) {
      updateAsset.mutate({ id: selected.id, data: data as never }, { onSuccess: () => { invalidate(); setModalMode(null); setSelected(null); } });
    }
  };

  const handleDelete = () => {
    if (!selected) return;
    deleteAsset.mutate({ id: selected.id }, { onSuccess: () => { invalidate(); setModalMode(null); setSelected(null); } });
  };

  return (
    <Layout>
      <div className="p-6">
        <PageHeader icon={Monitor} title="Asset Inventory" subtitle="Hardware and infrastructure catalog" iconColor="text-green-400">
          <button onClick={() => { setSelected(null); setModalMode("create"); }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 hover:bg-green-400 text-black text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> Add Asset
          </button>
        </PageHeader>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={Server} label="Online" value={counts.online} color="green" delay={0} />
          <StatCard icon={Server} label="Offline" value={counts.offline} color="red" delay={0.1} />
          <StatCard icon={Server} label="Maintenance" value={counts.maintenance} color="yellow" delay={0.2} />
          <StatCard icon={Server} label="Decommissioned" value={counts.decommissioned} color="purple" delay={0.3} />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input className="w-full pl-9 pr-3 py-2 rounded-lg bg-gray-900/60 border border-gray-800 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-green-500"
              placeholder="Search assets..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1 flex-wrap">
            {["all", "online", "offline", "maintenance", "decommissioned"].map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === s ? "bg-green-500/20 text-green-300 border border-green-500/40" : "text-gray-500 hover:text-white border border-transparent"}`}>
                {s === "all" ? "All" : s}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="h-44 rounded-xl bg-gray-800/40 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No assets found</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((a, i) => (
              <motion.div key={a.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => { setSelected(a); setModalMode("edit"); }}
                className="rounded-xl border border-gray-800/50 bg-gray-900/40 p-4 cursor-pointer hover:border-gray-700 transition-all group">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${typeIconColor[a.asset_type] ?? "text-gray-400 bg-gray-500/10"}`}>
                    {typeIcon[a.asset_type] ?? <Server className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{a.asset_name}</p>
                    <p className="text-[11px] text-gray-500 capitalize">{a.asset_type.replace("_", " ")}</p>
                  </div>
                </div>
                <div className="space-y-1.5 text-xs text-gray-400">
                  {a.ip_address && <div className="flex justify-between"><span>IP</span><span className="text-gray-300 font-mono">{a.ip_address}</span></div>}
                  {a.os && <div className="flex justify-between"><span>OS</span><span className="text-gray-300 truncate max-w-[100px]">{a.os}</span></div>}
                  {a.department && <div className="flex justify-between"><span>Dept</span><span className="text-gray-300 truncate max-w-[100px]">{a.department}</span></div>}
                </div>
                <div className="mt-3 flex justify-end">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${statusBadge[a.status] ?? "bg-gray-500/20 text-gray-400 border-gray-500/30"}`}>{a.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <Dialog open={!!modalMode} onOpenChange={() => { setModalMode(null); setSelected(null); }}>
          <DialogContent className="bg-[#0d1117] border-gray-800 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center justify-between">
                {modalMode === "create" ? "Add Asset" : `Edit Asset — ${selected?.asset_name}`}
                {modalMode === "edit" && selected && (
                  <button onClick={handleDelete} className="text-xs text-red-400 hover:text-red-300 border border-red-500/30 px-2 py-1 rounded-lg">Delete</button>
                )}
              </DialogTitle>
            </DialogHeader>
            <AssetForm initial={selected ?? undefined} onSave={handleSave} onClose={() => { setModalMode(null); setSelected(null); }} loading={createAsset.isPending || updateAsset.isPending} />
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
