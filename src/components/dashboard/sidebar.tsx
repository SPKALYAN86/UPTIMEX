"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Globe,
  AlertTriangle,
  BarChart3,
  Share2,
  ShieldCheck,
  Clock,
  Send,
  Sparkles,
  Bell,
  Settings,
  Layers,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Overview", href: "/dashboard", icon: Activity },
  { name: "Websites", href: "/dashboard/websites", icon: Globe },
  { name: "Incidents", href: "/dashboard/incidents", icon: AlertTriangle },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Status Pages", href: "/dashboard/status-pages", icon: Share2 },
  { name: "SSL Monitoring", href: "/dashboard/ssl", icon: ShieldCheck },
  { name: "Maintenance", href: "/dashboard/maintenance", icon: Clock },
  { name: "Telegram Bot", href: "/dashboard/telegram", icon: Send },
  { name: "AI Intelligence", href: "/dashboard/ai", icon: Sparkles },
  { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl flex flex-col shrink-0 min-h-screen">
      {/* Brand Logo */}
      <div className="h-16 flex items-center px-6 border-b border-zinc-800/60 gap-3">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Activity className="h-5 w-5 text-zinc-950 stroke-[2.5]" />
        </div>
        <div>
          <span className="font-bold text-lg text-zinc-100 tracking-tight">Uptime<span className="text-emerald-400">X</span></span>
          <span className="block text-[10px] text-zinc-500 font-mono tracking-wider uppercase">Reliability Engine</span>
        </div>
      </div>

      {/* Nav Links */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold text-zinc-500 tracking-wider uppercase font-mono">
          Monitoring & Insights
        </div>
        {navigation.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative",
                isActive
                  ? "bg-emerald-500/10 text-emerald-400 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              )}
            >
              <item.icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  isActive ? "text-emerald-400" : "text-zinc-500 group-hover:text-zinc-300"
                )}
              />
              <span className="flex-1">{item.name}</span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Bottom status badge */}
      <div className="p-4 border-t border-zinc-800/60">
        <div className="rounded-lg bg-zinc-900/70 border border-zinc-800 p-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-zinc-400 font-medium">Worker Engine</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-mono text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              ACTIVE
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">BullMQ distributed queue operational</p>
        </div>
      </div>
    </aside>
  );
}
