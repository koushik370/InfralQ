import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Ticket, Shield, Monitor, AlertTriangle, Network,
  X, Menu, Wifi
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, color: "text-cyan-400" },
  { href: "/helpdesk", label: "Help Desk", icon: Ticket, color: "text-blue-400" },
  { href: "/scanner", label: "Scanner", icon: Shield, color: "text-red-400" },
  { href: "/assets", label: "Assets", icon: Monitor, color: "text-green-400" },
  { href: "/incidents", label: "Incidents", icon: AlertTriangle, color: "text-orange-400" },
  { href: "/network", label: "Network Tools", icon: Network, color: "text-purple-400" },
];

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const [location] = useLocation();

  return (
    <div className="flex flex-col h-full bg-[#060a13] border-r border-gray-800/50">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-800/50">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 flex items-center justify-center">
          <Shield className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <span className="font-bold text-white text-lg tracking-tight">InfraIQ</span>
          <div className="text-[10px] text-gray-500 uppercase tracking-widest">Intelligence Platform</div>
        </div>
        {onClose && (
          <button onClick={onClose} className="ml-auto text-gray-500 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-white/5 text-white border border-white/10"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon className={cn("w-4.5 h-4.5", isActive ? item.color : "text-gray-500")} style={{ width: '1.125rem', height: '1.125rem' }} />
              {item.label}
              {isActive && (
                <div className={cn("ml-auto w-1.5 h-1.5 rounded-full", item.color.replace("text-", "bg-"))} />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-gray-800/50">
        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-green-500/5 border border-green-500/20">
          <div className="relative">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-40" />
          </div>
          <span className="text-xs text-green-400 font-medium">Systems Online</span>
          <Wifi className="w-3.5 h-3.5 text-green-500/60 ml-auto" />
        </div>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#070b14] text-white overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0 w-64 border-r border-gray-800/50 bg-transparent">
          <SidebarContent onClose={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-800/50 bg-[#060a13]">
          <button onClick={() => setMobileOpen(true)} className="text-gray-400 hover:text-white">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-white">InfraIQ</span>
          </div>
        </div>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
