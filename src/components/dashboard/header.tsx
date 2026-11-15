"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Bell, LogOut, User as UserIcon, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
  };
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  };

  const todayStr = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="h-16 border-b border-zinc-800/80 bg-zinc-950/60 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-sm font-semibold text-zinc-200">
            Welcome back, <span className="text-emerald-400 font-bold">{user?.name || "Developer"}</span>
          </h1>
          <p className="text-xs text-zinc-500 font-mono">{todayStr}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link href="/dashboard/websites/new">
          <Button size="sm" className="gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold shadow-md shadow-emerald-500/10">
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Add Website
          </Button>
        </Link>

        <Link href="/dashboard/notifications">
          <Button variant="outline" size="icon" className="h-9 w-9 text-zinc-400 hover:text-zinc-100 border-zinc-800 bg-zinc-900/50">
            <Bell className="h-4 w-4" />
          </Button>
        </Link>

        <div className="h-5 w-[1px] bg-zinc-800 mx-1" />

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-300">
            <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px]">
              {(user?.name || user?.email || "U")[0].toUpperCase()}
            </div>
            <span className="max-w-[120px] truncate">{user?.email || "user@uptimex.dev"}</span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            disabled={loggingOut}
            className="text-zinc-400 hover:text-red-400 gap-1.5 text-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
