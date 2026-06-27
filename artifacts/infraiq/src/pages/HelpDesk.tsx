import { useState } from "react";
import { Ticket, Plus, Search, X, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { useListTickets, useCreateTicket, useUpdateTicket, useDeleteTicket, getListTicketsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Layout } from "@/components/Layout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Ticket as TicketType } from "@workspace/api-client-react";

const priorityColor: Record<string, string> = {
  critical: "bg-red-500/20 text-red-300 border-red-500/40",
  high: "bg-orange-500/20 text-orange-300 border-orange-500/40",
  medium: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
  low: "bg-blue-500/20 text-blue-300 border-blue-500/40",
};

const statusColor: Record<string, string> = {
  open: "bg-blue-500/20 text-blue-300",
  in_progress: "bg-orange-500/20 text-orange-300",
  resolved: "bg-green-500/20 text-green-300",
  closed: "bg-gray-500/20 text-gray-400",
};

const CATEGORIES = ["hardware", "software", "network", "security", "access", "cloud", "other"];
const PRIORITIES = ["critical", "high", "medium", "low"];
const STATUSES = ["open", "in_progress", "resolved", "closed"];

function TicketForm({ initial, onSave, onClose, loading }: {
  initial?: Partial<TicketType>;
  onSave: (data: Record<string, unknown>) => void;
  onClose: () => void;
  loading: boolean;
}) {
  const [form, setForm] = useState<{
    title: string; description: string; category: string; priority: string;
    status: string; assigned_to: string; requester_name: string; requester_email: string;
    resolution_notes: string; sla_breach: boolean;
  }>({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? "other",
    priority: initial?.priority ?? "medium",
    status: initial?.status ?? "open",
    assigned_to: initial?.assigned_to ?? "",
    requester_name: initial?.requester_name ?? "",
    requester_email: initial?.requester_email ?? "",
    resolution_notes: initial?.resolution_notes ?? "",
    sla_breach: initial?.sla_breach ?? false,
  });

  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Title *</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-cyan-500"
            value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Ticket title" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Requester Name *</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-cyan-500"
            value={form.requester_name} onChange={e => setForm(f => ({ ...f, requester_name: e.target.value }))} placeholder="Full name" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Requester Email *</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-cyan-500"
            value={form.requester_email} onChange={e => setForm(f => ({ ...f, requester_email: e.target.value }))} placeholder="email@corp.com" />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Category</label>
          <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
            <SelectTrigger className="bg-gray-800/60 border-gray-700 text-white text-sm h-9"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">{CATEGORIES.map(c => <SelectItem key={c} value={c} className="text-white capitalize">{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Priority</label>
          <Select value={form.priority} onValueChange={v => setForm(f => ({ ...f, priority: v }))}>
            <SelectTrigger className="bg-gray-800/60 border-gray-700 text-white text-sm h-9"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">{PRIORITIES.map(p => <SelectItem key={p} value={p} className="text-white capitalize">{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Status</label>
          <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
            <SelectTrigger className="bg-gray-800/60 border-gray-700 text-white text-sm h-9"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-gray-900 border-gray-700">{STATUSES.map(s => <SelectItem key={s} value={s} className="text-white">{s.replace("_", " ")}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Assigned To</label>
          <input className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-cyan-500"
            value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))} placeholder="Technician name" />
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-400 mb-1 block">Description</label>
          <textarea className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-cyan-500 resize-none"
            rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Detailed description..." />
        </div>
        {(initial?.status === "resolved" || initial?.status === "closed") && (
          <div className="col-span-2">
            <label className="text-xs text-gray-400 mb-1 block">Resolution Notes</label>
            <textarea className="w-full px-3 py-2 rounded-lg bg-gray-800/60 border border-gray-700 text-white text-sm focus:outline-none focus:border-cyan-500 resize-none"
              rows={2} value={form.resolution_notes} onChange={e => setForm(f => ({ ...f, resolution_notes: e.target.value }))} placeholder="How was this resolved?" />
          </div>
        )}
      </div>
      <div className="flex gap-2 pt-2">
        <button onClick={() => onSave(form)} disabled={loading || !form.title || !form.requester_name || !form.requester_email}
          className="flex-1 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-black font-semibold text-sm transition-colors">
          {loading ? "Saving..." : "Save Ticket"}
        </button>
        <button onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 hover:text-white text-sm transition-colors">Cancel</button>
      </div>
    </div>
  );
}

export function HelpDesk() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState("all");
  const [modalMode, setModalMode] = useState<"create" | "view" | null>(null);
  const [selected, setSelected] = useState<TicketType | null>(null);

  const { data: tickets = [], isLoading } = useListTickets();
  const createTicket = useCreateTicket();
  const updateTicket = useUpdateTicket();
  const deleteTicket = useDeleteTicket();

  const invalidate = () => qc.invalidateQueries({ queryKey: getListTicketsQueryKey() });

  const filtered = tickets.filter(t => {
    const matchStatus = statusTab === "all" || t.status === statusTab;
    const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) || t.requester_name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const counts = {
    open: tickets.filter(t => t.status === "open").length,
    in_progress: tickets.filter(t => t.status === "in_progress").length,
    resolved: tickets.filter(t => t.status === "resolved").length,
    critical: tickets.filter(t => t.priority === "critical").length,
  };

  const handleCreate = (data: Record<string, unknown>) => {
    createTicket.mutate({ data: data as never }, {
      onSuccess: () => { invalidate(); setModalMode(null); }
    });
  };

  const handleUpdate = (data: Record<string, unknown>) => {
    if (!selected) return;
    updateTicket.mutate({ id: selected.id, data: data as never }, {
      onSuccess: () => { invalidate(); setModalMode(null); setSelected(null); }
    });
  };

  const handleDelete = () => {
    if (!selected) return;
    deleteTicket.mutate({ id: selected.id }, {
      onSuccess: () => { invalidate(); setModalMode(null); setSelected(null); }
    });
  };

  return (
    <Layout>
      <div className="p-6">
        <PageHeader icon={Ticket} title="Help Desk" subtitle="Ticket management system" iconColor="text-blue-400">
          <button onClick={() => { setSelected(null); setModalMode("create"); }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-400 text-white text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> New Ticket
          </button>
        </PageHeader>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={Ticket} label="Open" value={counts.open} color="blue" delay={0} />
          <StatCard icon={Ticket} label="In Progress" value={counts.in_progress} color="orange" delay={0.1} />
          <StatCard icon={Ticket} label="Resolved" value={counts.resolved} color="green" delay={0.2} />
          <StatCard icon={Ticket} label="Critical" value={counts.critical} color="red" delay={0.3} />
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input className="w-full pl-9 pr-3 py-2 rounded-lg bg-gray-900/60 border border-gray-800 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500"
              placeholder="Search tickets..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1">
            {["all", "open", "in_progress", "resolved", "closed"].map(s => (
              <button key={s} onClick={() => setStatusTab(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusTab === s ? "bg-blue-500/20 text-blue-300 border border-blue-500/40" : "text-gray-500 hover:text-white border border-transparent"}`}>
                {s === "all" ? "All" : s.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Ticket List */}
        {isLoading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-gray-800/40 animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No tickets found</div>
        ) : (
          <div className="space-y-2">
            {filtered.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                onClick={() => { setSelected(t); setModalMode("view"); }}
                className="rounded-xl border border-gray-800/50 bg-gray-900/40 p-4 cursor-pointer hover:border-gray-700 hover:bg-gray-900/60 transition-all">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold uppercase ${priorityColor[t.priority] ?? "bg-gray-500/20 text-gray-300"}`}>{t.priority}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-700/60 text-gray-400 capitalize">{t.category}</span>
                      {t.sla_breach && <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/30">SLA Breach</span>}
                    </div>
                    <p className="text-sm font-medium text-white truncate">{t.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{t.requester_name} · {t.assigned_to ? `Assigned to ${t.assigned_to}` : "Unassigned"} · {formatDistanceToNow(new Date(t.created_at), { addSuffix: true })}</p>
                  </div>
                  <span className={`shrink-0 text-[10px] px-2 py-1 rounded-lg font-medium ${statusColor[t.status] ?? "bg-gray-500/20 text-gray-400"}`}>{t.status.replace("_", " ")}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Create Modal */}
        <Dialog open={modalMode === "create"} onOpenChange={() => setModalMode(null)}>
          <DialogContent className="bg-[#0d1117] border-gray-800 text-white max-w-lg">
            <DialogHeader><DialogTitle className="text-white">New Ticket</DialogTitle></DialogHeader>
            <TicketForm onSave={handleCreate} onClose={() => setModalMode(null)} loading={createTicket.isPending} />
          </DialogContent>
        </Dialog>

        {/* View/Edit Modal */}
        <Dialog open={modalMode === "view" && !!selected} onOpenChange={() => { setModalMode(null); setSelected(null); }}>
          <DialogContent className="bg-[#0d1117] border-gray-800 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-white flex items-center justify-between">
                <span>Ticket #{selected?.ticket_id ?? selected?.id}</span>
                <button onClick={handleDelete} className="text-xs text-red-400 hover:text-red-300 border border-red-500/30 px-2 py-1 rounded-lg">Delete</button>
              </DialogTitle>
            </DialogHeader>
            {selected && (
              <TicketForm initial={selected} onSave={handleUpdate} onClose={() => { setModalMode(null); setSelected(null); }} loading={updateTicket.isPending} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
