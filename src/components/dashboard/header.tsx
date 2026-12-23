"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Bell, LogOut } from "lucide-react";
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

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = user?.name?.trim().split(" ")[0] || "there";

  const todayStr = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(now);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-6 backdrop-blur-sm sm:px-8">
      <div>
        <h1 className="text-sm font-medium text-zinc-200" suppressHydrationWarning>
          {greeting}, <span className="text-clay-300">{firstName}</span>
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500" suppressHydrationWarning>
          {todayStr}
        </p>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link href="/dashboard/websites/new">
          <Button size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            Add a site
          </Button>
        </Link>

        <Link href="/dashboard/notifications">
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </Button>
        </Link>

        <div className="mx-1 hidden h-5 w-px bg-zinc-800 sm:block" />

        <div className="hidden items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 py-1 pl-1.5 pr-3 text-xs text-zinc-300 md:flex">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-clay-500/20 text-[10px] font-bold text-clay-300">
            {(user?.name || user?.email || "U")[0].toUpperCase()}
          </span>
          <span className="max-w-[140px] truncate">{user?.name || user?.email}</span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          disabled={loggingOut}
          className="gap-1.5 text-xs"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{loggingOut ? "Signing out..." : "Sign out"}</span>
        </Button>
      </div>
    </header>
  );
}
