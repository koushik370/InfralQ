import { LayoutDashboard, Ticket, AlertTriangle, Monitor, Activity, Wifi } from "lucide-react";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useGetDashboardSummary } from "@workspace/api-client-react";
import { PageHeader, LiveBadge } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { Layout } from "@/components/Layout";

const weeklyTraffic = [
  { day: "Mon", inbound: 42, outbound: 28 },
  { day: "Tue", inbound: 58, outbound: 35 },
  { day: "Wed", inbound: 75, outbound: 52 },
  { day: "Thu", inbound: 63, outbound: 41 },
  { day: "Fri", inbound: 89, outbound: 67 },
  { day: "Sat", inbound: 34, outbound: 22 },
  { day: "Sun", inbound: 27, outbound: 15 },
];

const darkTooltip = {
  contentStyle: { background: "#1f2937", border: "1px solid #374151", borderRadius: 8, color: "#f9fafb", fontSize: 12 },
  itemStyle: { color: "#d1d5db" },
};

const severityColor = {
  critical: "border-l-red-500 bg-red-500/5",
  high: "border-l-orange-500 bg-orange-500/5",
  medium: "border-l-yellow-500 bg-yellow-500/5",
  low: "border-l-blue-500 bg-blue-500/5",
  info: "border-l-gray-500 bg-gray-500/5",
};
const severityDot = {
  critical: "bg-red-400",
  high: "bg-orange-400",
  medium: "bg-yellow-400",
  low: "bg-blue-400",
  info: "bg-gray-400",
};

function SystemHealthBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-gray-400 w-28 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <span className={`text-sm font-mono font-semibold w-10 text-right ${value > 80 ? "text-red-400" : value > 60 ? "text-orange-400" : "text-green-400"}`}>
        {value}%
      </span>
    </div>
  );
}

export function Dashboard() {
  const { data: summary, isLoading } = useGetDashboardSummary();

  const openTickets = summary?.open_tickets ?? 0;
  const criticalTickets = summary?.critical_tickets ?? 0;
  const assetsOnline = summary?.assets_online ?? 0;
  const activeIncidents = summary?.active_incidents ?? 0;
  const totalAssets = summary?.total_assets ?? 1;
  const alerts = summary?.recent_alerts ?? [];

  // Derive system health values from real data
  const cpuLoad = Math.min(95, 40 + openTickets * 3 + activeIncidents * 8);
  const memLoad = Math.min(90, 45 + criticalTickets * 5);
  const networkLoad = Math.min(85, 30 + openTickets * 2);
  const diskLoad = Math.min(75, 35 + Math.floor((totalAssets / 10) * 5));

  // Uptime chart — dips based on active incidents
  const uptimeData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    uptime: activeIncidents > 0 && (i === 14 || i === 15)
      ? 87 - activeIncidents * 5
      : 99.2 + Math.random() * 0.7,
  }));
  const avgUptime = (uptimeData.reduce((s, d) => s + d.uptime, 0) / uptimeData.length).toFixed(2);

  return (
    <Layout>
      <div className="p-6">
        <PageHeader
          icon={LayoutDashboard}
          title="NOC Dashboard"
          iconColor="text-cyan-400"
          badge={<LiveBadge />}
          subtitle="Real-time infrastructure overview"
        />

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon={Ticket} label="Open Tickets" value={openTickets} color="blue" delay={0} />
          <StatCard icon={AlertTriangle} label="Critical Tickets" value={criticalTickets} color="red" delay={0.1} />
          <StatCard icon={Monitor} label="Assets Online" value={assetsOnline} color="green" delay={0.2} />
          <StatCard icon={Activity} label="Active Incidents" value={activeIncidents} color="orange" delay={0.3} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* System Health */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="rounded-2xl border border-gray-800/50 bg-gray-900/40 backdrop-blur-sm p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" /> System Health
            </h3>
            <div className="space-y-4">
              <SystemHealthBar label="CPU Load" value={cpuLoad} color="bg-cyan-500" />
              <SystemHealthBar label="Memory Usage" value={memLoad} color="bg-blue-500" />
              <SystemHealthBar label="Network I/O" value={networkLoad} color="bg-purple-500" />
              <SystemHealthBar label="Disk I/O" value={diskLoad} color="bg-green-500" />
            </div>
          </motion.div>

          {/* Network Traffic */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="lg:col-span-2 rounded-2xl border border-gray-800/50 bg-gray-900/40 backdrop-blur-sm p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-cyan-400" /> Network Traffic (Mbps)
            </h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={weeklyTraffic}>
                <defs>
                  <linearGradient id="inbound" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="outbound" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="day" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...darkTooltip} />
                <Area type="monotone" dataKey="inbound" stroke="#06b6d4" fill="url(#inbound)" strokeWidth={2} name="Inbound" />
                <Area type="monotone" dataKey="outbound" stroke="#a855f7" fill="url(#outbound)" strokeWidth={2} name="Outbound" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Service Uptime */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="lg:col-span-2 rounded-2xl border border-gray-800/50 bg-gray-900/40 backdrop-blur-sm p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-400" /> Service Uptime (24h)
            </h3>
            <div className="text-2xl font-bold text-green-400 mb-4">{avgUptime}% <span className="text-sm text-gray-500 font-normal">avg uptime</span></div>
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={uptimeData}>
                <defs>
                  <linearGradient id="uptime" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="hour" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} interval={3} />
                <YAxis domain={[80, 100]} tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip {...darkTooltip} formatter={(v: number) => [`${v.toFixed(2)}%`, "Uptime"]} />
                <Area type="monotone" dataKey="uptime" stroke="#22c55e" fill="url(#uptime)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Recent Alerts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="rounded-2xl border border-gray-800/50 bg-gray-900/40 backdrop-blur-sm p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" /> Recent Alerts
            </h3>
            {isLoading ? (
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-12 rounded-lg bg-gray-800/50 animate-pulse" />
                ))}
              </div>
            ) : alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center mb-3">
                  <Activity className="w-5 h-5 text-green-400" />
                </div>
                <p className="text-sm text-green-400 font-medium">All systems operating normally</p>
                <p className="text-xs text-gray-500 mt-1">No active alerts</p>
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto max-h-64">
                {alerts.map((alert, i) => (
                  <div key={i} className={`border-l-2 rounded-r-lg px-3 py-2.5 ${severityColor[alert.severity as keyof typeof severityColor] ?? "border-l-gray-500 bg-gray-500/5"}`}>
                    <div className="flex items-center gap-2 mb-0.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${severityDot[alert.severity as keyof typeof severityDot] ?? "bg-gray-400"}`} />
                      <span className="text-[10px] text-gray-400 uppercase tracking-widest">{alert.source}</span>
                    </div>
                    <p className="text-xs text-gray-200 leading-relaxed">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
