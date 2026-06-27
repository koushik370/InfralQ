import { useState } from "react";
import { Shield, Search, ChevronDown, ChevronUp, Clock, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { useRunVulnerabilityScan, useCreateNetworkScan, useListNetworkScans, useDeleteNetworkScan, getListNetworkScansQueryKey, type NetworkScan } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/PageHeader";
import { Layout } from "@/components/Layout";

interface ScanData {
  risk_score: number;
  risk_level: string;
  summary: string;
  open_ports?: Array<{ port: number; protocol: string; service: string; state: string }>;
  services?: Array<{ name: string; product: string; version: string; port: number }>;
  vulnerabilities?: Array<{ title: string; severity: string; description: string; remediation: string; cvss_score: number; category: string }>;
  dns_info?: string | null;
  ssl_info?: string | null;
  whois_info?: string | null;
  total_vulnerabilities?: number;
  critical_count?: number;
  high_count?: number;
  medium_count?: number;
  low_count?: number;
}

const riskColor = {
  critical: { text: "text-red-400", stroke: "#ef4444", bg: "bg-red-500/20 border-red-500/40 text-red-300" },
  high: { text: "text-orange-400", stroke: "#f97316", bg: "bg-orange-500/20 border-orange-500/40 text-orange-300" },
  medium: { text: "text-yellow-400", stroke: "#eab308", bg: "bg-yellow-500/20 border-yellow-500/40 text-yellow-300" },
  low: { text: "text-blue-400", stroke: "#3b82f6", bg: "bg-blue-500/20 border-blue-500/40 text-blue-300" },
  safe: { text: "text-green-400", stroke: "#22c55e", bg: "bg-green-500/20 border-green-500/40 text-green-300" },
};

const sevColor: Record<string, string> = {
  critical: "border-red-500/40 bg-red-500/5",
  high: "border-orange-500/40 bg-orange-500/5",
  medium: "border-yellow-500/40 bg-yellow-500/5",
  low: "border-blue-500/40 bg-blue-500/5",
};

const sevBadge: Record<string, string> = {
  critical: "bg-red-500/20 text-red-300",
  high: "bg-orange-500/20 text-orange-300",
  medium: "bg-yellow-500/20 text-yellow-300",
  low: "bg-blue-500/20 text-blue-300",
};

function RiskGauge({ score, level }: { score: number; level: string }) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75;
  const offset = arc - (arc * score) / 100;
  const c = riskColor[level as keyof typeof riskColor] ?? riskColor.safe;

  return (
    <div className="flex flex-col items-center">
      <svg width="200" height="140" viewBox="0 0 200 140">
        <circle cx="100" cy="110" r={r} fill="none" stroke="#1f2937" strokeWidth="12"
          strokeDasharray={`${arc} ${circ - arc}`} strokeLinecap="round" transform="rotate(-225 100 110)" />
        <motion.circle cx="100" cy="110" r={r} fill="none" stroke={c.stroke} strokeWidth="12"
          strokeDasharray={`${arc} ${circ - arc}`} strokeLinecap="round" transform="rotate(-225 100 110)"
          initial={{ strokeDashoffset: arc }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ strokeDashoffset: offset }}
        />
        <text x="100" y="105" textAnchor="middle" fill="white" fontSize="32" fontWeight="bold" fontFamily="monospace">{score}</text>
        <text x="100" y="125" textAnchor="middle" fill="#6b7280" fontSize="11">/100</text>
      </svg>
      <span className={`text-sm font-bold uppercase tracking-widest ${c.text}`}>{level}</span>
    </div>
  );
}

export function Scanner() {
  const qc = useQueryClient();
  const [target, setTarget] = useState("");
  const [sevFilter, setSevFilter] = useState("all");
  const [expandedVuln, setExpandedVuln] = useState<number | null>(null);
  const [scanResult, setScanResult] = useState<ScanData | null>(null);

  const runScan = useRunVulnerabilityScan();
  const createScan = useCreateNetworkScan();
  const { data: history = [] } = useListNetworkScans();
  const deleteScan = useDeleteNetworkScan();

  const invalidateHistory = () => qc.invalidateQueries({ queryKey: getListNetworkScansQueryKey() });

  const handleScan = () => {
    if (!target.trim()) return;
    setScanResult(null);
    setExpandedVuln(null);
    runScan.mutate({ data: { target: target.trim() } }, {
      onSuccess: (result) => {
        setScanResult(result as unknown as ScanData);
        const scanType = /^(\d{1,3}\.){3}\d{1,3}$/.test(target.trim()) ? "ip" as const : "domain" as const;
        createScan.mutate({
          data: {
            target: target.trim(),
            scan_type: scanType,
            risk_score: result.risk_score,
            risk_level: result.risk_level as never,
            summary: result.summary,
            open_ports_json: JSON.stringify(result.open_ports),
            vulnerabilities_json: JSON.stringify(result.vulnerabilities),
            services_json: JSON.stringify(result.services),
            total_vulnerabilities: result.total_vulnerabilities,
            critical_count: result.critical_count,
            high_count: result.high_count,
            medium_count: result.medium_count,
            low_count: result.low_count,
            dns_info: result.dns_info,
            ssl_info: result.ssl_info,
            whois_info: result.whois_info,
          }
        }, { onSuccess: invalidateHistory });
      }
    });
  };

  const vulns = (scanResult?.vulnerabilities ?? [])
    .filter(v => sevFilter === "all" || v.severity === sevFilter)
    .sort((a, b) => {
      const order = ["critical", "high", "medium", "low"];
      return order.indexOf(a.severity) - order.indexOf(b.severity);
    });

  const ports = scanResult?.open_ports ?? [];
  const services = scanResult?.services ?? [];

  const loadHistoryScan = (scan: NetworkScan) => {
    setScanResult({
      risk_score: scan.risk_score,
      risk_level: scan.risk_level,
      summary: scan.summary ?? "",
      open_ports: JSON.parse(scan.open_ports_json ?? "[]"),
      services: JSON.parse(scan.services_json ?? "[]"),
      vulnerabilities: JSON.parse(scan.vulnerabilities_json ?? "[]"),
      dns_info: scan.dns_info,
      ssl_info: scan.ssl_info,
      whois_info: scan.whois_info,
      total_vulnerabilities: scan.total_vulnerabilities ?? undefined,
      critical_count: scan.critical_count ?? undefined,
      high_count: scan.high_count ?? undefined,
      medium_count: scan.medium_count ?? undefined,
      low_count: scan.low_count ?? undefined,
    });
    setTarget(scan.target);
  };

  return (
    <Layout>
      <div className="p-6">
        <PageHeader icon={Shield} title="Vulnerability Scanner" subtitle="AI-powered security assessment" iconColor="text-red-400" />

        {/* Scan input */}
        <div className="rounded-2xl border border-gray-800/50 bg-gray-900/40 p-5 mb-6">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-red-500 text-sm"
                placeholder="Enter domain or IP address (e.g. example.com, 192.168.1.1)"
                value={target} onChange={e => setTarget(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleScan()} />
            </div>
            <button onClick={handleScan} disabled={runScan.isPending || !target.trim()}
              className="px-5 py-2.5 rounded-lg bg-red-500 hover:bg-red-400 disabled:opacity-40 text-white font-semibold text-sm transition-colors whitespace-nowrap">
              {runScan.isPending ? "Scanning..." : "Run Scan"}
            </button>
          </div>
        </div>

        {/* Scanning animation */}
        <AnimatePresence>
          {runScan.isPending && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="relative w-20 h-20">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 border-transparent border-t-red-500 border-r-red-500/50" />
                <div className="absolute inset-3 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-red-400" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-white font-semibold">Scanning {target}</p>
                <p className="text-sm text-gray-400 mt-1">Analyzing security posture...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {scanResult && !runScan.isPending && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {/* Risk gauge + counts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="rounded-2xl border border-gray-800/50 bg-gray-900/40 p-5 flex flex-col items-center justify-center">
                <RiskGauge score={Math.round(scanResult.risk_score as number)} level={scanResult.risk_level as string} />
                <p className="text-xs text-gray-500 mt-2 text-center max-w-[180px]">{(scanResult.summary as string ?? "").split(".")[0]}.</p>
              </div>
              <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Critical", val: scanResult.critical_count as number, c: "bg-red-500/20 border-red-500/40 text-red-300" },
                  { label: "High", val: scanResult.high_count as number, c: "bg-orange-500/20 border-orange-500/40 text-orange-300" },
                  { label: "Medium", val: scanResult.medium_count as number, c: "bg-yellow-500/20 border-yellow-500/40 text-yellow-300" },
                  { label: "Low", val: scanResult.low_count as number, c: "bg-blue-500/20 border-blue-500/40 text-blue-300" },
                ].map(({ label, val, c }) => (
                  <div key={label} className={`rounded-xl border p-4 text-center ${c}`}>
                    <div className="text-3xl font-bold">{val}</div>
                    <div className="text-xs font-medium mt-1">{label}</div>
                  </div>
                ))}

                {/* Open Ports */}
                <div className="col-span-2 sm:col-span-4 rounded-xl border border-gray-800/50 bg-gray-800/20 p-4">
                  <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Open Ports</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="text-gray-500">{["Port", "Protocol", "Service", "State"].map(h => <th key={h} className="text-left pb-2 pr-4 font-medium">{h}</th>)}</tr></thead>
                      <tbody>{ports.map((p, i) => (
                        <tr key={i} className="border-t border-gray-800/50">
                          <td className="py-1.5 pr-4 font-mono text-cyan-400">{p.port}</td>
                          <td className="py-1.5 pr-4 text-gray-400 uppercase">{p.protocol}</td>
                          <td className="py-1.5 pr-4 text-gray-300">{p.service}</td>
                          <td className="py-1.5">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${p.state === "open" ? "text-green-400 bg-green-500/10" : p.state === "filtered" ? "text-yellow-400 bg-yellow-500/10" : "text-gray-400 bg-gray-500/10"}`}>{p.state}</span>
                          </td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* DNS / SSL / WHOIS */}
            {(scanResult.dns_info || scanResult.ssl_info || scanResult.whois_info) && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "DNS Info", val: scanResult.dns_info as string },
                  { label: "SSL Info", val: scanResult.ssl_info as string },
                  { label: "WHOIS Info", val: scanResult.whois_info as string },
                ].filter(x => x.val).map(({ label, val }) => (
                  <div key={label} className="rounded-xl border border-gray-800/50 bg-gray-900/40 p-4">
                    <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">{label}</h4>
                    <pre className="text-xs text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">{val}</pre>
                  </div>
                ))}
              </div>
            )}

            {/* Vulnerabilities */}
            <div className="rounded-2xl border border-gray-800/50 bg-gray-900/40 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400" /> Vulnerabilities ({vulns.length})
                </h3>
                <div className="flex gap-1">
                  {["all", "critical", "high", "medium", "low"].map(s => (
                    <button key={s} onClick={() => setSevFilter(s)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${sevFilter === s ? "bg-red-500/20 text-red-300 border border-red-500/40" : "text-gray-500 hover:text-white"}`}>
                      {s === "all" ? "All" : s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                {vulns.map((v, i) => (
                  <div key={i} className={`rounded-xl border p-4 cursor-pointer ${sevColor[v.severity] ?? "border-gray-800/50"}`}
                    onClick={() => setExpandedVuln(expandedVuln === i ? null : i)}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${sevBadge[v.severity] ?? "bg-gray-500/20 text-gray-400"}`}>{v.severity}</span>
                        <span className="text-sm font-medium text-white">{v.title}</span>
                        <span className="text-[11px] text-gray-500 hidden sm:inline">{v.category}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 font-mono">CVSS {v.cvss_score}</span>
                        {expandedVuln === i ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                      </div>
                    </div>
                    <AnimatePresence>
                      {expandedVuln === i && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="mt-3 pt-3 border-t border-gray-800/50 space-y-2">
                            <p className="text-sm text-gray-300">{v.description}</p>
                            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                              <p className="text-xs text-green-400 font-semibold mb-1">Remediation</p>
                              <p className="text-xs text-gray-300">{v.remediation}</p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
                {vulns.length === 0 && <p className="text-center text-gray-500 text-sm py-4">No vulnerabilities found for this filter</p>}
              </div>
            </div>
          </motion.div>
        )}

        {/* Scan history */}
        {history.length > 0 && (
          <div className="mt-6 rounded-2xl border border-gray-800/50 bg-gray-900/40 p-5">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-gray-400" /> Scan History
            </h3>
            <div className="space-y-2">
              {history.slice(0, 10).map((scan) => {
                const c = riskColor[scan.risk_level as keyof typeof riskColor] ?? riskColor.safe;
                return (
                  <div key={scan.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 cursor-pointer transition-colors"
                    onClick={() => loadHistoryScan(scan)}>
                    <div className="flex items-center gap-3">
                      <Shield className={`w-4 h-4 ${c.text}`} />
                      <div>
                        <p className="text-sm text-white font-mono">{scan.target}</p>
                        <p className="text-xs text-gray-500">{formatDistanceToNow(new Date(scan.created_at), { addSuffix: true })}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold ${c.text}`}>Score: {Math.round(scan.risk_score)}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold uppercase ${c.bg}`}>{scan.risk_level}</span>
                      <button onClick={e => { e.stopPropagation(); deleteScan.mutate({ id: scan.id }, { onSuccess: invalidateHistory }); }}
                        className="text-gray-600 hover:text-red-400 text-xs transition-colors">Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
