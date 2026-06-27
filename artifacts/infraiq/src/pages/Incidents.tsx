import { useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { useListIncidents, useCreateIncident, useUpdateIncident, useDeleteIncident, getListIncidentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Layout } from "@/components/Layout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Incident } from "@workspace/api-client-react";

const SEVERITIES = ["P1", "P2", "P3", "P4"];
const STATUSES = ["active", "investigating", "mitigated", "resolved"];

const severityBadge: Record<string, string> = {
  P1: "bg-red-500/20 text-red-300 border-red-500/40",
  P2: "bg-orange-500/20 text-orange-300 border-orange-500/40",
  P3: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
  P4: "bg-blue-500/20 text-blue-300 border-blue-500/40",
};

const statusBadge: Record<string, string> = {
  active: "bg-red-500/20 text-red-300",
  investigating: "bg-orange-500/20 text-orange-300",
  mitigated: "bg-yellow-500/20 text-yellow-300",
  resolved: "bg-green-500/20 text-green-300",
};

function IncidentForm({ initial, onSave, onClose, loading }: {
  initial?: Partial<Incident>;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<{
    title: string; severity: string; status: string; affected_systems: string;
    impact: string; root_cause: string; timeline: string; assigned_team: string; resolved_at: string;
  }>({
    title: initial?.title ?? "",
    severity: initial?.severity ?? "P3",
    status: initial?.status ?? "active",
    affected_systems: initial?.affected_systems ?? "",
    impact: initial?.impact ?? "",
    root_cause: initial?.root_cause ?? "",
    timeline: initial?.timeline ?? "",
    assigned_team: initial?.assigned_team ?? "",
    resolved_at: initial?.resolved_at ?? "",
  });

  return (
    <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Title *</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-orange-500"
            value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Incident title" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Severity</label>
          <Select value={form.severity} onValueChange={v => setForm(f => ({ ...f, severity: v }))}>
            <SelectTrigger className="bg-gray-800/60 border-gray-700 text-white text-sm h-9"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">{SEVERITIES.map(s => <SelectItem key={s} value={s} className="text-white">{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Status</label>
          <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
            <SelectTrigger className="bg-gray-800/60 border-gray-700 text-white text-sm h-9"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">{STATUSES.map(s => <SelectItem key={s} value={s} className="text-white capitalize">{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Affected Systems</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-orange-500"
            value={form.affected_systems} onChange={e => setForm(f => ({ ...f, affected_systems: e.target.value }))} placeholder="DB-SRV-01, APP-SRV-02" />
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Impact</label>
          <textarea className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-orange-500 resize-none"
            rows={2} value={form.impact} onChange={e => setForm(f => ({ ...f, impact: e.target.value }))} />
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Root Cause</label>
          <textarea className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-orange-500 resize-none"
            rows={2} value={form.root_cause} onChange={e => setForm(f => ({ ...f, root_cause: e.target.value }))} />
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Timeline</label>
          <textarea className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-orange-500 resize-none"
            rows={2} value={form.timeline} onChange={e => setForm(f => ({ ...f, timeline: e.target.value }))} placeholder="14:32 Failover triggered | 14:35 Team engaged" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Assigned Team</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-orange-500"
            value={form.assigned_team} onChange={e => setForm(f => ({ ...f, assigned_team: e.target.value }))} placeholder="Network Team" />
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={() => onSave(form)} disabled={loading || !form.title}
          className="flex-1 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 disabled:opacity-40 text-black font-semibold text-sm transition-colors">
          {loading ? "Saving..." : "Save Incident"}
        </button>
        <button onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 hover:text-white text-sm transition-colors">Cancel</button>
      </div>
    </div>
  );
}

export function Incidents() {
  const qc = useQueryClient();
  const [modalMode, setModalMode] = useState<"create" | "view" | null>(null);
  const [selected, setSelected] = useState<Incident | null>(null);

  const { data: incidents = [], isLoading } = useListIncidents();
  const createIncident = useCreateIncident();
  const updateIncident = useUpdateIncident();
  const deleteIncident = useDeleteIncident();

  const invalidate = () => qc.invalidateQueries({ queryKey: getListIncidentsQueryKey() });

  const counts = {
    active: incidents.filter(i => i.status === "active").length,
    investigating: incidents.filter(i => i.status === "investigating").length,
    mitigated: incidents.filter(i => i.status === "mitigated").length,
    resolved: incidents.filter(i => i.status === "resolved").length,
  };

  const handleCreate = (data: Record<string, unknown>) => {
    createIncident.mutate({ data: data as never }, { onSuccess: () => { invalidate(); setModalMode(null); } });
  };

  const handleUpdate = (data: Record<string, unknown>) => {
    if (!selected) return;
    updateIncident.mutate({ id: selected.id, data: data as never }, { onSuccess: () => { invalidate(); setModalMode(null); setSelected(null); } });
  };

  const handleDelete = () => {
    if (!selected) return;
    deleteIncident.mutate({ id: selected.id }, { onSuccess: () => { invalidate(); setModalMode(null); setSelected(null); } });
  };

  return (
    <Layout>
      <div className="p-6">
        <PageHeader icon={AlertTriangle} title="Incident Manager" subtitle="Active incident tracking" iconColor="text-orange-400">
          <button onClick={() => { setSelected(null); setModalMode("create"); }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-black text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> New Incident
          </button>
        </PageHeader>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={AlertTriangle} label="Active" value={counts.active} color="red" delay={0} />
          <StatCard icon={AlertTriangle} label="Investigating" value={counts.investigating} color="orange" delay={0.1} />
          <StatCard icon={AlertTriangle} label="Mitigated" value={counts.mitigated} color="yellow" delay={0.2} />
          <StatCard icon={AlertTriangle} label="Resolved" value={counts.resolved} color="green" delay={0.3} />
        </div>

        {isLoading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-24 rounded-xl bg-gray-800/40 animate-pulse" />)}</div>
        ) : incidents.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No incidents found</div>
        ) : (
          <div className="space-y-3">
            {incidents.map((inc, i) => (
              <motion.div key={inc.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                onClick={() => { setSelected(inc); setModalMode("view"); }}
                className={`rounded-xl border bg-gray-900/40 p-4 cursor-pointer hover:bg-gray-900/60 transition-all ${inc.severity === "P1" ? "border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.1)]" : "border-gray-800/50 hover:border-gray-700"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-wider ${severityBadge[inc.severity] ?? ""}`}>{inc.severity}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-lg font-medium ${statusBadge[inc.status] ?? "bg-gray-500/20 text-gray-400"}`}>{inc.status}</span>
                    </div>
                    <p className="font-semibold text-white">{inc.title}</p>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 mt-1.5 text-xs text-gray-500">
                      {inc.affected_systems && <span>Systems: <span className="text-gray-400">{inc.affected_systems}</span></span>}
                      {inc.assigned_team && <span>Team: <span className="text-gray-400">{inc.assigned_team}</span></span>}
                      <span>{formatDistanceToNow(new Date(inc.created_at), { addSuffix: true })}</span>
                    </div>
                    {inc.impact && <p className="text-xs text-gray-500 mt-1.5 line-clamp-1">{inc.impact}</p>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <Dialog open={modalMode === "create"} onOpenChange={() => setModalMode(null)}>
          <DialogContent className="bg-[#0d1117] border-gray-800 text-white max-w-lg">
            <DialogHeader><DialogTitle className="text-white">New Incident</DialogTitle></DialogHeader>
            <IncidentForm onSave={handleCreate} onClose={() => setModalMode(null)} loading={createIncident.isPending} />
          </DialogContent>
        </Dialog>

        <Dialog open={modalMode === "view" && !!selected} onOpenChange={() => { setModalMode(null); setSelected(null); }}>
          <DialogContent className="bg-[#0d1117] border-gray-800 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center justify-between">
                <span>Incident {selected?.incident_id ?? `#${selected?.id}`}</span>
                <button onClick={handleDelete} className="text-xs text-red-400 hover:text-red-300 border border-red-500/30 px-2 py-1 rounded-lg">Delete</button>
              </DialogTitle>
            </DialogHeader>
            {selected && (
              <IncidentForm initial={selected} onSave={handleUpdate} onClose={() => { setModalMode(null); setSelected(null); }} loading={updateIncident.isPending} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
