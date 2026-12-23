import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatMs, formatUptime } from "@/lib/utils";
import {
  Globe,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  Send,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";

export const revalidate = 0; // Dynamic server-rendered

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Fetch all user's websites with counts and configurations
  const [websites, recentIncidents, telegram] = await Promise.all([
    prisma.website.findMany({
      where: { userId: user.userId },
      include: {
        configuration: true,
        sslCertificate: true,
        healthChecks: {
          orderBy: { checkedAt: "desc" },
          take: 30,
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.incident.findMany({
      where: { website: { userId: user.userId } },
      include: {
        website: { select: { name: true, url: true } },
      },
      orderBy: { startedAt: "desc" },
      take: 5,
    }),
    prisma.telegramIntegration.findUnique({
      where: { userId: user.userId },
      select: { isConnected: true, botUsername: true },
    }),
  ]);

  // Aggregate Metrics
  const totalWebsites = websites.length;
  const operationalCount = websites.filter((w) => w.currentStatus === "OPERATIONAL").length;
  const downCount = websites.filter((w) => w.currentStatus === "DOWN").length;
  const activeIncidentsCount = recentIncidents.filter((i) => i.status !== "RESOLVED").length;

  // Compute average uptime across all websites
  let totalChecks = 0;
  let totalSuccess = 0;
  websites.forEach((site) => {
    site.healthChecks.forEach((chk) => {
      totalChecks++;
      if (chk.isSuccess) totalSuccess++;
    });
  });
  const avgUptime = totalChecks > 0 ? (totalSuccess / totalChecks) * 100 : 100;

  // Prepare chart series from most recent checks
  const chartDataMap: { [time: string]: { time: string; [key: string]: any } } = {};
  websites.slice(0, 3).forEach((site) => {
    site.healthChecks
      .slice(0, 15)
      .reverse()
      .forEach((chk) => {
        const timeStr = new Date(chk.checkedAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        if (!chartDataMap[timeStr]) {
          chartDataMap[timeStr] = { time: timeStr };
        }
        chartDataMap[timeStr][site.name] = chk.responseTimeMs;
      });
  });
  const chartPoints = Object.values(chartDataMap);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-100">
            Overview
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            {totalWebsites === 0
              ? "Nothing here yet. Add a site and we'll start keeping watch."
              : downCount > 0
              ? `${downCount} of your ${totalWebsites} sites ${downCount === 1 ? "is" : "are"} not answering right now.`
              : "All quiet across the sites you're watching."}
          </p>
        </div>
        <Link href="/dashboard/websites/new">
          <Button className="gap-1.5">
            <Plus className="h-4 w-4" />
            Add a site
          </Button>
        </Link>
      </div>

      {/* Telegram callout */}
      {!telegram?.isConnected && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-clay-500/25 bg-clay-500/[0.07] p-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3 md:items-center">
            <div className="rounded-lg bg-clay-500/15 p-2 text-clay-300">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-100">
                Get a Telegram message when a site goes down
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Connect a bot once, and you&rsquo;ll hear about outages and recoveries on your phone.
              </p>
            </div>
          </div>
          <Link href="/dashboard/telegram">
            <Button size="sm" variant="secondary" className="gap-1.5 whitespace-nowrap text-xs">
              Connect Telegram
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Metric cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400">Sites watched</span>
              <Globe className="h-4 w-4 text-zinc-500" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-zinc-100">{totalWebsites}</span>
              <span className="text-xs text-zinc-500">total</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400">Up right now</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-emerald-300">
                {operationalCount}
              </span>
              <span className="text-xs text-zinc-500">answering</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400">Down right now</span>
              <XCircle className="h-4 w-4 text-red-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span
                className={`font-mono text-2xl font-semibold ${
                  downCount > 0 ? "text-red-300" : "text-zinc-100"
                }`}
              >
                {downCount}
              </span>
              <span className="text-xs text-zinc-500">failing</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400">Recent uptime</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-zinc-100">
                {formatUptime(avgUptime)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-400">Open incidents</span>
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span
                className={`font-mono text-2xl font-semibold ${
                  activeIncidentsCount > 0 ? "text-amber-300" : "text-zinc-100"
                }`}
              >
                {activeIncidentsCount}
              </span>
              <span className="text-xs text-zinc-500">unresolved</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Latency chart */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="font-display text-lg font-medium">Response times</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              How long your three most recent sites took to answer, in milliseconds.
            </CardDescription>
          </div>
          <Link href="/dashboard/analytics">
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-zinc-400 hover:text-zinc-100">
              More analytics
              <ArrowUpRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <DashboardCharts data={chartPoints} websites={websites.slice(0, 3).map((w) => w.name)} />
        </CardContent>
      </Card>

      {/* Sites table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-display text-lg font-medium">Your sites</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Latest check result for each site.
            </CardDescription>
          </div>
          <Link href="/dashboard/websites">
            <Button variant="outline" size="sm" className="text-xs">
              View all ({totalWebsites})
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {websites.length === 0 ? (
            <div className="p-12 text-center">
              <Globe className="mx-auto mb-3 h-9 w-9 text-zinc-600" />
              <h3 className="text-sm font-medium text-zinc-200">No sites added yet</h3>
              <p className="mx-auto mt-1 mb-4 max-w-sm text-xs text-zinc-400">
                Paste a URL and UptimeX will start checking it on a schedule. You can hook up
                Telegram alerts afterwards.
              </p>
              <Link href="/dashboard/websites/new">
                <Button size="sm">Add your first site</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-800/80 bg-zinc-950/40 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-6 py-3">Site</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last response</th>
                    <th className="px-4 py-3">Health</th>
                    <th className="px-4 py-3">Every</th>
                    <th className="px-4 py-3">Checked</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {websites.slice(0, 10).map((site) => {
                    const latestCheck = site.healthChecks[0];
                    return (
                      <tr key={site.id} className="transition-colors hover:bg-zinc-800/20">
                        <td className="px-6 py-4">
                          <Link href={`/dashboard/websites/${site.id}`} className="group">
                            <span className="font-medium text-zinc-200 transition-colors group-hover:text-clay-300">
                              {site.name}
                            </span>
                            <span className="block max-w-xs truncate font-mono text-xs text-zinc-500">
                              {site.url}
                            </span>
                          </Link>
                        </td>
                        <td className="px-4 py-4">
                          {site.currentStatus === "OPERATIONAL" && (
                            <Badge variant="success">Up</Badge>
                          )}
                          {site.currentStatus === "DOWN" && (
                            <Badge variant="destructive">Down</Badge>
                          )}
                          {site.currentStatus === "DEGRADED" && (
                            <Badge variant="warning">Slow</Badge>
                          )}
                          {site.currentStatus === "MAINTENANCE" && (
                            <Badge variant="info">Maintenance</Badge>
                          )}
                          {site.currentStatus === "PAUSED" && (
                            <Badge variant="outline">Paused</Badge>
                          )}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-zinc-300">
                          {latestCheck ? formatMs(latestCheck.responseTimeMs) : "Waiting"}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs">
                          <span
                            className={
                              site.healthScore >= 90
                                ? "font-medium text-emerald-300"
                                : site.healthScore >= 75
                                ? "font-medium text-amber-300"
                                : "font-medium text-red-300"
                            }
                          >
                            {site.healthScore.toFixed(0)}/100
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-zinc-400">
                          {site.intervalMinutes} min
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-zinc-400">
                          {site.lastCheckedAt
                            ? new Date(site.lastCheckedAt).toLocaleTimeString()
                            : "Not yet"}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link href={`/dashboard/websites/${site.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-xs text-zinc-300 hover:text-clay-300"
                            >
                              Details
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent incidents */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-display text-lg font-medium">Recent incidents</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Outages that made it past the failure threshold.
            </CardDescription>
          </div>
          <Link href="/dashboard/incidents">
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-zinc-400 hover:text-zinc-100">
              All incidents
              <ArrowUpRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentIncidents.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">
              <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-400/70" />
              Nothing to report. All quiet right now.
            </div>
          ) : (
            <div className="space-y-3">
              {recentIncidents.map((incident) => (
                <div
                  key={incident.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/70 bg-zinc-950/50 p-3.5 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        incident.status === "RESOLVED"
                          ? "bg-emerald-400"
                          : "bg-red-400 animate-pulse"
                      }`}
                    />
                    <div>
                      <span className="font-medium text-zinc-200">{incident.website.name}</span>
                      <span className="ml-2 text-zinc-400">{incident.failureReason}</span>
                      <p className="mt-0.5 font-mono text-[11px] text-zinc-500">
                        Started {new Date(incident.startedAt).toLocaleString()}
                        {incident.durationSeconds &&
                          ` · lasted ${Math.round(incident.durationSeconds / 60)} min`}
                      </p>
                    </div>
                  </div>
                  <Link href={`/dashboard/incidents/${incident.id}`}>
                    <Button variant="outline" size="sm" className="h-7 text-xs">
                      Open
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
