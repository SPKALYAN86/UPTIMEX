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
  FileText,
  Bell,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";

const groups = [
  {
    label: "Monitoring",
    items: [
      { name: "Overview", href: "/dashboard", icon: Activity },
      { name: "Sites", href: "/dashboard/websites", icon: Globe },
      { name: "Incidents", href: "/dashboard/incidents", icon: AlertTriangle },
      { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Sharing & tools",
    items: [
      { name: "Status pages", href: "/dashboard/status-pages", icon: Share2 },
      { name: "SSL certificates", href: "/dashboard/ssl", icon: ShieldCheck },
      { name: "Maintenance", href: "/dashboard/maintenance", icon: Clock },
      { name: "Telegram bot", href: "/dashboard/telegram", icon: Send },
      { name: "Error notes", href: "/dashboard/ai", icon: FileText },
    ],
  },
  {
    label: "Account",
    items: [
      { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
      { name: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-zinc-800/80 bg-zinc-950">
      <div className="flex h-16 items-center border-b border-zinc-800/60 px-5">
        <Logo href="/dashboard" tone="dark" />
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              {group.label}
            </div>
            {group.items.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-clay-500/10 font-medium text-clay-200"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
                  )}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-clay-400" />
                  )}
                  <item.icon
                    className={cn(
                      "h-4 w-4 transition-colors",
                      isActive ? "text-clay-300" : "text-zinc-500 group-hover:text-zinc-300"
                    )}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="border-t border-zinc-800/60 p-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-300">Background worker</span>
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Running
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-zinc-500">
            Checks are queued in Redis and run on schedule.
          </p>
        </div>
      </div>
    </aside>
  );
}
