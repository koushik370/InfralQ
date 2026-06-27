import { useState } from "react";
import { Network, Activity, GitBranch, Search, Globe, Server, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useRunNetworkTool, type NetworkToolRequestTool } from "@workspace/api-client-react";
import { PageHeader } from "@/components/PageHeader";
import { Layout } from "@/components/Layout";
import { formatDistanceToNow } from "date-fns";

const tools = [
  { id: "ping", label: "Ping", icon: Activity, color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/30" },
  { id: "traceroute", label: "Traceroute", icon: GitBranch, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
  { id: "dns", label: "DNS Lookup", icon: Search, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/30" },
  { id: "whois", label: "WHOIS", icon: Globe, color: "text-green-400", bg: "bg-green-500/10 border-green-500/30" },
  { id: "ports", label: "Port Check", icon: Server, color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/30" },
  { id: "ssl", label: "SSL Check", icon: Lock, color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
];

interface HistoryItem {
  id: string;
  tool: string;
  target: string;
  output: string;
  timestamp: Date;
}

export function NetworkTools() {
  const [selectedTool, setSelectedTool] = useState("ping");
  const [target, setTarget] = useState("");
  const [output, setOutput] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const runTool = useRunNetworkTool();

  const activeTool = tools.find(t => t.id === selectedTool)!;
  const ActiveIcon = activeTool.icon;

  const handleRun = () => {
    if (!target.trim()) return;
    setOutput(null);
    runTool.mutate({ data: { tool: selectedTool as NetworkToolRequestTool, target: target.trim() } }, {
      onSuccess: (result) => {
        const out = result.output as string ?? "";
        setOutput(out);
        setHistory(prev => [{ id: Math.random().toString(36).slice(2), tool: selectedTool, target: target.trim(), output: out, timestamp: new Date() }, ...prev.slice(0, 19)]);
      }
    });
  };

  return (
    <Layout>
      <div className="p-6">
        <PageHeader icon={Network} title="Network Tools" subtitle="Diagnostic and reconnaissance utilities" iconColor="text-purple-400" />

        {/* Tool selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {tools.map(tool => {
            const Icon = tool.icon;
            const isActive = selectedTool === tool.id;
            return (
              <button key={tool.id} onClick={() => setSelectedTool(tool.id)}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all text-sm font-medium ${isActive ? `${tool.bg} ${tool.color}` : "border-gray-800/50 text-gray-500 hover:text-white hover:border-gray-700 bg-gray-900/40"}`}>
                <Icon className="w-5 h-5" />
                <span className="text-xs">{tool.label}</span>
              </button>
            );
          })}
        </div>

        {/* Target input */}
        <div className="rounded-2xl border border-gray-800/50 bg-gray-900/40 p-5 mb-5">
          <div className="flex gap-3 items-center mb-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${activeTool.bg}`}>
              <ActiveIcon className={`w-4 h-4 ${activeTool.color}`} />
            </div>
            <span className={`font-semibold text-sm ${activeTool.color}`}>{activeTool.label}</span>
          </div>
          <div className="flex gap-3">
            <input className="flex-1 px-3 py-2.5 rounded-lg bg-gray-800/60 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-sm font-mono"
              placeholder="Enter hostname or IP address..."
              value={target} onChange={e => setTarget(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleRun()} />
            <button onClick={handleRun} disabled={runTool.isPending || !target.trim()}
              className="px-5 py-2.5 rounded-lg bg-purple-500 hover:bg-purple-400 disabled:opacity-40 text-white font-semibold text-sm transition-colors">
              {runTool.isPending ? "Running..." : "Run"}
            </button>
          </div>
        </div>

        {/* Terminal output */}
        <div className="rounded-2xl border border-gray-800/50 overflow-hidden mb-5">
          <div className="flex items-center gap-2 px-4 py-3 bg-[#0a0e17] border-b border-gray-800/50">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
            <div className="w-3 h-3 rounded-full bg-green-500/60" />
            <span className="ml-2 text-xs text-gray-500 font-mono">terminal — infraiq</span>
          </div>
          <div className="bg-[#0a0e17] p-4 h-80 overflow-y-auto font-mono text-sm">
            {!output && !runTool.isPending && (
              <div className="text-gray-600 text-xs">
                <span className="text-purple-400">infraiq</span>
                <span className="text-gray-500">@noc</span>
                <span className="text-gray-600">:~$ </span>
                <span className="animate-pulse text-gray-500">Enter a target and run a tool...</span>
              </div>
            )}
            {runTool.isPending && (
              <div className="text-gray-400 text-xs">
                <span className="text-purple-400">infraiq</span>
                <span className="text-gray-500">@noc</span>
                <span className="text-gray-600">:~$ </span>
                <span className="text-cyan-400">{selectedTool} {target}</span>
                <br />
                <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="text-green-400">
                  Running {activeTool.label}...
                </motion.span>
              </div>
            )}
            <AnimatePresence>
              {output && !runTool.isPending && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="text-xs mb-2">
                    <span className="text-purple-400">infraiq</span>
                    <span className="text-gray-500">@noc</span>
                    <span className="text-gray-600">:~$ </span>
                    <span className="text-cyan-400">{selectedTool} {target}</span>
                  </div>
                  <pre className="text-green-400 text-xs whitespace-pre-wrap leading-relaxed">{output}</pre>
                  <div className="mt-2 text-xs">
                    <span className="text-purple-400">infraiq</span>
                    <span className="text-gray-500">@noc</span>
                    <span className="text-gray-600">:~$ </span>
                    <span className="animate-pulse text-gray-500">_</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Session history */}
        {history.length > 0 && (
          <div className="rounded-2xl border border-gray-800/50 bg-gray-900/40 p-5">
            <h3 className="text-sm font-semibold text-white mb-3">Session History</h3>
            <div className="space-y-2">
              {history.map(h => {
                const t = tools.find(x => x.id === h.tool)!;
                const Icon = t?.icon ?? Network;
                return (
                  <button key={h.id} onClick={() => { setSelectedTool(h.tool); setTarget(h.target); setOutput(h.output); }}
                    className="w-full flex items-center gap-3 p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/60 transition-colors text-left">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center border ${t?.bg ?? "bg-gray-500/10 border-gray-500/30"}`}>
                      <Icon className={`w-3.5 h-3.5 ${t?.color ?? "text-gray-400"}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-mono text-gray-300 truncate block">{h.tool} {h.target}</span>
                      <span className="text-[11px] text-gray-600">{formatDistanceToNow(h.timestamp, { addSuffix: true })}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 shrink-0">Click to reload</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
