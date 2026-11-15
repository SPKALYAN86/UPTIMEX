import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { formatDuration } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Clock, ArrowRight, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const revalidate = 0;

export default async function IncidentsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const statusFilter = searchParams.status;
  const where: any = {
    website: { userId: user.userId },
  };

  if (statusFilter && ["INVESTIGATING", "IDENTIFIED", "MONITORING", "RESOLVED"].includes(statusFilter)) {
    where.status = statusFilter;
  }

  const incidents = await prisma.incident.findMany({
    where,
    include: {
      website: { select: { id: true, name: true, url: true } },
    },
    orderBy: { startedAt: "desc" },
    take: 50,
  });

  const activeCount = await prisma.incident.count({
    where: {
      website: { userId: user.userId },
      status: { not: "RESOLVED" },
    },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100">
            Incident Management
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Track consecutive downtime outages, root cause analysis, and restoration logs.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          <Link href="/dashboard/incidents">
            <Button
              variant={!statusFilter ? "secondary" : "ghost"}
              size="sm"
              className="text-xs"
            >
              All
            </Button>
          </Link>
          <Link href="/dashboard/incidents?status=INVESTIGATING">
            <Button
              variant={statusFilter === "INVESTIGATING" ? "secondary" : "ghost"}
              size="sm"
              className="text-xs text-red-400"
            >
              Active ({activeCount})
            </Button>
          </Link>
          <Link href="/dashboard/incidents?status=RESOLVED">
            <Button
              variant={statusFilter === "RESOLVED" ? "secondary" : "ghost"}
              size="sm"
              className="text-xs text-emerald-400"
            >
              Resolved
            </Button>
          </Link>
        </div>
      </div>

      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardContent className="p-0">
          {incidents.length === 0 ? (
            <div className="p-16 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-400/60 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-zinc-200">No incidents recorded</h3>
              <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
                All monitored endpoints have maintained continuous uptime without reaching consecutive failure thresholds.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-950/40 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800/80">
                  <tr>
                    <th className="py-3.5 px-6">Incident / Website</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Failure Reason</th>
                    <th className="py-3.5 px-4">Failed Checks</th>
                    <th className="py-3.5 px-4">Duration</th>
                    <th className="py-3.5 px-4">Detected At</th>
                    <th className="py-3.5 px-6 text-right">Diagnostics</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {incidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-zinc-800/20 transition-colors">
                      <td className="py-4 px-6">
                        <Link href={`/dashboard/incidents/${inc.id}`} className="group block">
                          <span className="font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">
                            {inc.website.name}
                          </span>
                          <span className="block text-xs text-zinc-500 font-mono truncate max-w-xs mt-0.5">
                            {inc.website.url}
                          </span>
                        </Link>
                      </td>
                      <td className="py-4 px-4">
                        {inc.status === "INVESTIGATING" && (
                          <Badge variant="destructive">Investigating</Badge>
                        )}
                        {inc.status === "IDENTIFIED" && (
                          <Badge variant="warning">Identified</Badge>
                        )}
                        {inc.status === "MONITORING" && (
                          <Badge variant="info">Monitoring Recovery</Badge>
                        )}
                        {inc.status === "RESOLVED" && (
                          <Badge variant="success">Resolved</Badge>
                        )}
                      </td>
                      <td className="py-4 px-4 text-xs text-zinc-300 max-w-xs truncate">
                        {inc.failureReason}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-zinc-400">
                        {inc.failedChecksCount} checks
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-zinc-300">
                        {inc.durationSeconds ? formatDuration(inc.durationSeconds) : "Ongoing"}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs text-zinc-400">
                        {new Date(inc.startedAt).toLocaleString()}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Link href={`/dashboard/incidents/${inc.id}`}>
                          <Button variant="outline" size="sm" className="h-8 text-xs border-zinc-700/60 gap-1.5 hover:text-emerald-400">
                            View Diagnostic
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
