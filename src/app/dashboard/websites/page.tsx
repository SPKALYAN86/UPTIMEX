import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatMs, formatUptime } from "@/lib/utils";
import { Globe, Plus, Search, ExternalLink, Play, Pause, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WebsiteActions } from "@/components/dashboard/website-actions";

export const revalidate = 0;

export default async function WebsitesPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const websites = await prisma.website.findMany({
    where: { userId: user.userId },
    include: {
      configuration: true,
      sslCertificate: true,
      healthChecks: {
        orderBy: { checkedAt: "desc" },
        take: 1,
      },
      _count: {
        select: {
          incidents: { where: { status: { not: "RESOLVED" } } },
          healthChecks: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100">Websites</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Manage your monitored endpoints, health check frequencies, and alerts.
          </p>
        </div>
        <Link href="/dashboard/websites/new">
          <Button className="gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold">
            <Plus className="h-4 w-4" />
            Add Website
          </Button>
        </Link>
      </div>

      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardContent className="p-0">
          {websites.length === 0 ? (
            <div className="p-16 text-center">
              <Globe className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-zinc-200">No websites monitored</h3>
              <p className="text-sm text-zinc-400 mt-1 mb-6 max-w-md mx-auto">
                Add your websites, APIs, or internal microservices to begin real-time monitoring and downtime detection.
              </p>
              <Link href="/dashboard/websites/new">
                <Button className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold">
                  Add New Website
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-950/40 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800/80">
                  <tr>
                    <th className="py-3.5 px-6">Website</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Interval</th>
                    <th className="py-3.5 px-4">Response Time</th>
                    <th className="py-3.5 px-4">Health Score</th>
                    <th className="py-3.5 px-4">Last Checked</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {websites.map((site) => {
                    const latest = site.healthChecks[0];
                    return (
                      <tr key={site.id} className="hover:bg-zinc-800/20 transition-colors">
                        <td className="py-4 px-6">
                          <Link href={`/dashboard/websites/${site.id}`} className="group block">
                            <span className="font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">
                              {site.name}
                            </span>
                            <span className="block text-xs text-zinc-500 font-mono truncate max-w-xs mt-0.5">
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
                        <td className="py-4 px-4 text-xs text-zinc-400">
                          {site.intervalMinutes} min
                        </td>
                        <td className="py-4 px-4 font-mono text-xs text-zinc-300">
                          {latest ? formatMs(latest.responseTimeMs) : "Pending"}
                        </td>
                        <td className="py-4 px-4 font-mono text-xs font-bold">
                          <span
                            className={
                              site.healthScore >= 90
                                ? "text-emerald-400"
                                : site.healthScore >= 75
                                ? "text-amber-400"
                                : "text-red-400"
                            }
                          >
                            {site.healthScore.toFixed(0)}/100
                          </span>
                        </td>
                        <td className="py-4 px-4 text-xs text-zinc-400 font-mono">
                          {site.lastCheckedAt
                            ? new Date(site.lastCheckedAt).toLocaleTimeString()
                            : "Never"}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <WebsiteActions websiteId={site.id} isPaused={site.isPaused} />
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
    </div>
  );
}
