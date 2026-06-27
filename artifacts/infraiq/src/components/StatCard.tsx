import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  color: "blue" | "red" | "green" | "orange" | "cyan" | "purple" | "yellow";
  delay?: number;
  trend?: string;
}

const colorMap = {
  blue: {
    icon: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    glow: "shadow-blue-500/10",
    gradient: "from-blue-500/5",
  },
  red: {
    icon: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    glow: "shadow-red-500/10",
    gradient: "from-red-500/5",
  },
  green: {
    icon: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    glow: "shadow-green-500/10",
    gradient: "from-green-500/5",
  },
  orange: {
    icon: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
    glow: "shadow-orange-500/10",
    gradient: "from-orange-500/5",
  },
  cyan: {
    icon: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    glow: "shadow-cyan-500/10",
    gradient: "from-cyan-500/5",
  },
  purple: {
    icon: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    glow: "shadow-purple-500/10",
    gradient: "from-purple-500/5",
  },
  yellow: {
    icon: "text-yellow-400",
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/20",
    glow: "shadow-yellow-500/10",
    gradient: "from-yellow-500/5",
  },
};

export function StatCard({ icon: Icon, label, value, color, delay = 0, trend }: StatCardProps) {
  const c = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={cn(
        "relative overflow-hidden rounded-2xl border p-5",
        "bg-gray-900/40 backdrop-blur-sm",
        c.border,
        `shadow-lg ${c.glow}`
      )}
    >
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none", c.gradient, "to-transparent")} />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", c.bg)}>
            <Icon className={cn("w-5 h-5", c.icon)} />
          </div>
          {trend && (
            <span className="text-xs text-gray-500">{trend}</span>
          )}
        </div>
        <div className="text-3xl font-bold text-white tabular-nums mb-1">{value}</div>
        <div className="text-sm text-gray-400">{label}</div>
      </div>
    </motion.div>
  );
}
