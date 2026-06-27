import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  iconColor?: string;
  badge?: React.ReactNode;
  children?: React.ReactNode;
}

export function PageHeader({ icon: Icon, title, subtitle, iconColor = "text-cyan-400", badge, children }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className={cn("w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center", iconColor)}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white">{title}</h1>
            {badge}
          </div>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

export function LiveBadge() {
  return (
    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/30">
      <div className="relative w-1.5 h-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
        <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-50" />
      </div>
      <span className="text-[10px] font-semibold text-green-400 uppercase tracking-widest">Live</span>
    </div>
  );
}
