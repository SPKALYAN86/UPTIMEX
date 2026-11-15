import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatMs, formatUptime } from "@/lib/utils";
import {
  Globe,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  TrendingUp,
  ShieldCheck,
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
  const degradedCount = websites.filter((w) => w.currentStatus === "DEGRADED").length;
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
    site.healthChecks.slice(0, 15).reverse().forEach((chk) => {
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
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100">
            System Overview
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Real-time status, health scores, and uptime telemetry across all monitored endpoints.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/websites/new">
            <Button className="gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold">
              <Plus className="h-4 w-4" />
              Add Website
            </Button>
          </Link>
        </div>
      </div>

      {/* Telegram Alert Connection Callout */}
      {!telegram?.isConnected && (
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 backdrop-blur-md">
          <div className="flex items-start md:items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-zinc-100">
                Connect Telegram for Real-time Downtime Alerts
              </h4>
              <p className="text-xs text-zinc-400 mt-0.5">
                Receive instant notifications on your phone whenever your websites go down or recover.
              </p>
            </div>
          </div>
          <Link href="/dashboard/telegram">
            <Button size="sm" variant="secondary" className="gap-1.5 text-xs whitespace-nowrap">
              Connect Bot
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Websites */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Total Monitored</span>
              <Globe className="h-4 w-4 text-zinc-500" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-zinc-100">{totalWebsites}</span>
              <span className="text-xs text-zinc-500">endpoints</span>
            </div>
          </CardContent>
        </Card>

        {/* Operational Websites */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Operational</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-emerald-400">{operationalCount}</span>
              <span className="text-xs text-zinc-500">online</span>
            </div>
          </CardContent>
        </Card>

        {/* Down Websites */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Outages</span>
              <XCircle className="h-4 w-4 text-red-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-red-400">{downCount}</span>
              <span className="text-xs text-zinc-500">down now</span>
            </div>
          </CardContent>
        </Card>

        {/* Avg Uptime */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Avg Uptime</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-zinc-100">{formatUptime(avgUptime)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Active Incidents */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Active Incidents</span>
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-amber-400">{activeIncidentsCount}</span>
              <span className="text-xs text-zinc-500">unresolved</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Latency & Telemetry Chart */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base font-semibold">Response Time Telemetry</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Live HTTP latency (ms) for top active websites
            </CardDescription>
          </div>
          <Link href="/dashboard/analytics">
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-zinc-400 hover:text-zinc-200">
              Detailed Analytics
              <ArrowUpRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <DashboardCharts data={chartPoints} websites={websites.slice(0, 3).map((w) => w.name)} />
        </CardContent>
      </Card>

      {/* Monitored Websites Table */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Monitored Websites</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Deterministic health checks and status indicators
            </CardDescription>
          </div>
          <Link href="/dashboard/websites">
            <Button variant="outline" size="sm" className="text-xs">
              View All ({totalWebsites})
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {websites.length === 0 ? (
            <div className="p-12 text-center">
              <Globe className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-zinc-200">No websites monitored yet</h3>
              <p className="text-xs text-zinc-400 mt-1 mb-4">
                Add your first URL to begin automated health checks and Telegram alerts.
              </p>
              <Link href="/dashboard/websites/new">
                <Button size="sm" className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold">
                  Add Your First Website
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-950/40 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800/80">
                  <tr>
                    <th className="py-3 px-6">Website</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Latest Latency</th>
                    <th className="py-3 px-4">Health Score</th>
                    <th className="py-3 px-4">Interval</th>
                    <th className="py-3 px-4">Last Check</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {websites.slice(0, 10).map((site) => {
                    const latestCheck = site.healthChecks[0];
                    return (
                      <tr key={site.id} className="hover:bg-zinc-800/20 transition-colors">
                        <td className="py-4 px-6">
                          <Link href={`/dashboard/websites/${site.id}`} className="group">
                            <span className="font-medium text-zinc-200 group-hover:text-emerald-400 transition-colors">
                              {site.name}
                            </span>
                            <span className="block text-xs text-zinc-500 truncate max-w-xs font-mono">
                              {site.url}
                            </span>
                          </Link>
                        </td>
                        <td className="py-4 px-4">
                          {site.currentStatus === "OPERATIONAL" && (
                            <Badge variant="success">Operational</Badge>
                          )}
                          {site.currentStatus === "DOWN" && (
                            <Badge variant="destructive">Down</Badge>
                          )}
                          {site.currentStatus === "DEGRADED" && (
                            <Badge variant="warning">Degraded</Badge>
                          )}
                          {site.currentStatus === "MAINTENANCE" && (
                            <Badge variant="info">Maintenance</Badge>
                          )}
                          {site.currentStatus === "PAUSED" && (
                            <Badge variant="outline">Paused</Badge>
                          )}
                        </td>
                        <td className="py-4 px-4 font-mono text-xs text-zinc-300">
                          {latestCheck ? formatMs(latestCheck.responseTimeMs) : "Pending"}
                        </td>
                        <td className="py-4 px-4 font-mono text-xs">
                          <span
                            className={
                              site.healthScore >= 90
                                ? "text-emerald-400 font-bold"
                                : site.healthScore >= 75
                                ? "text-amber-400 font-bold"
                                : "text-red-400 font-bold"
                            }
                          >
                            {site.healthScore.toFixed(0)}/100
                          </span>
                        </td>
                        <td className="py-4 px-4 text-xs text-zinc-400">
                          Every {site.intervalMinutes}m
                        </td>
                        <td className="py-4 px-4 text-xs text-zinc-400 font-mono">
                          {site.lastCheckedAt
                            ? new Date(site.lastCheckedAt).toLocaleTimeString()
                            : "Never"}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <Link href={`/dashboard/websites/${site.id}`}>
                            <Button variant="ghost" size="sm" className="h-8 text-xs text-zinc-300 hover:text-emerald-400">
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

      {/* Recent Incidents Card */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold">Recent Incidents</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Consecutive outage history and resolution timelines
            </CardDescription>
          </div>
          <Link href="/dashboard/incidents">
            <Button variant="ghost" size="sm" className="gap-1 text-xs text-zinc-400 hover:text-zinc-200">
              All Incidents
              <ArrowUpRight className="h-3 w-3" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {recentIncidents.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">
              <CheckCircle2 className="h-6 w-6 text-emerald-400 mx-auto mb-2 opacity-60" />
              No incidents reported. All monitored websites are operating smoothly.
            </div>
          ) : (
            <div className="space-y-3">
              {recentIncidents.map((incident) => (
                <div
                  key={incident.id}
                  className="flex items-center justify-between p-3.5 rounded-lg bg-zinc-950/60 border border-zinc-800/60 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        incident.status === "RESOLVED" ? "bg-emerald-400" : "bg-red-400 animate-pulse"
                      }`}
                    />
                    <div>
                      <span className="font-semibold text-zinc-200">{incident.website.name}</span>
                      <span className="text-zinc-400 ml-2">({incident.failureReason})</span>
                      <p className="text-[11px] text-zinc-500 mt-0.5 font-mono">
                        Started: {new Date(incident.startedAt).toLocaleString()}
                        {incident.durationSeconds && ` • Downtime: ${Math.round(incident.durationSeconds / 60)} min`}
                      </p>
                    </div>
                  </div>
                  <Link href={`/dashboard/incidents/${incident.id}`}>
                    <Button variant="outline" size="sm" className="h-7 text-xs border-zinc-700/60">
                      View Diagnostics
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
