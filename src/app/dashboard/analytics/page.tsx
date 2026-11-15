import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { AnalyticsService } from "@/services/analytics/analytics.service";
import { formatMs, formatUptime } from "@/lib/utils";
import { BarChart3, TrendingUp, Activity, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";

export const revalidate = 0;

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const websites = await prisma.website.findMany({
    where: { userId: user.userId },
    include: {
      healthChecks: {
        where: {
          checkedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
        orderBy: { checkedAt: "asc" },
      },
    },
  });

  // Calculate aggregate metrics
  let totalChecks = 0;
  let totalSuccessful = 0;
  const allLatencies: number[] = [];

  const siteSummaries = websites.map((site) => {
    const checks = site.healthChecks;
    const siteLatencies = checks.map((c) => c.responseTimeMs);
    const siteSuccessful = checks.filter((c) => c.isSuccess).length;
    const uptime = checks.length > 0 ? (siteSuccessful / checks.length) * 100 : 100;
    const percentiles = AnalyticsService.calculatePercentiles(siteLatencies);

    totalChecks += checks.length;
    totalSuccessful += siteSuccessful;
    allLatencies.push(...siteLatencies);

    return {
      id: site.id,
      name: site.name,
      uptime,
      percentiles,
      checksCount: checks.length,
      currentStatus: site.currentStatus,
    };
  });

  const aggregatePercentiles = AnalyticsService.calculatePercentiles(allLatencies);
  const aggregateUptime = totalChecks > 0 ? (totalSuccessful / totalChecks) * 100 : 100;

  // Chart data points
  const chartDataMap: { [time: string]: { time: string; [key: string]: any } } = {};
  websites.slice(0, 4).forEach((site) => {
    site.healthChecks.slice(-30).forEach((chk) => {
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
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">Performance Analytics</h2>
        <p className="text-sm text-zinc-400 mt-1">
          P50, P95, and P99 latency percentiles, uptime distribution, and reliability telemetry.
        </p>
      </div>

      {/* Aggregate Percentiles Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">P50 Latency</span>
            <p className="text-xl font-bold font-mono text-zinc-100 mt-1">
              {formatMs(aggregatePercentiles.p50)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">P95 Latency</span>
            <p className="text-xl font-bold font-mono text-amber-400 mt-1">
              {formatMs(aggregatePercentiles.p95)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">P99 Latency</span>
            <p className="text-xl font-bold font-mono text-red-400 mt-1">
              {formatMs(aggregatePercentiles.p99)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">Avg Latency</span>
            <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
              {formatMs(aggregatePercentiles.avg)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">Fleet Uptime</span>
            <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
              {formatUptime(aggregateUptime)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">Total Probes</span>
            <p className="text-xl font-bold font-mono text-zinc-300 mt-1">
              {totalChecks}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Aggregate Telemetry Chart */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Comparative Response Time (24h)</CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            Real-time latency trends across your primary endpoints
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DashboardCharts data={chartPoints} websites={websites.slice(0, 4).map((w) => w.name)} />
        </CardContent>
      </Card>

      {/* Per-Website Breakdown Table */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Endpoint Latency Matrix</CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            Granular percentiles distribution per monitored endpoint
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/40 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800/80">
                <tr>
                  <th className="py-3 px-6">Website</th>
                  <th className="py-3 px-4">24h Uptime</th>
                  <th className="py-3 px-4">P50 (Median)</th>
                  <th className="py-3 px-4">P95</th>
                  <th className="py-3 px-4">P99</th>
                  <th className="py-3 px-4">Avg</th>
                  <th className="py-3 px-4">Min / Max</th>
                  <th className="py-3 px-6 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 font-mono">
                {siteSummaries.map((site) => (
                  <tr key={site.id} className="hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3.5 px-6 font-sans font-medium text-zinc-200">
                      {site.name}
                    </td>
                    <td className="py-3.5 px-4 text-emerald-400 font-bold">
                      {formatUptime(site.uptime)}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">
                      {formatMs(site.percentiles.p50)}
                    </td>
                    <td className="py-3.5 px-4 text-amber-400">
                      {formatMs(site.percentiles.p95)}
                    </td>
                    <td className="py-3.5 px-4 text-red-400">
                      {formatMs(site.percentiles.p99)}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-200">
                      {formatMs(site.percentiles.avg)}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-[11px]">
                      {formatMs(site.percentiles.min)} / {formatMs(site.percentiles.max)}
                    </td>
                    <td className="py-3.5 px-6 text-right font-sans">
                      <Link href={`/dashboard/websites/${site.id}`}>
                        <span className="text-xs text-emerald-400 hover:underline">
                          View Site &rarr;
                        </span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
