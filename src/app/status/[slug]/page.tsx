import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { formatMs, formatUptime, formatDuration } from "@/lib/utils";
import { Activity, CheckCircle2, AlertTriangle, XCircle, ShieldCheck, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const revalidate = 60; // Cache for 60 seconds

export default async function PublicStatusPage({
  params,
}: {
  params: { slug: string };
}) {
  const slug = params.slug.toLowerCase();

  const statusPage = await prisma.statusPage.findUnique({
    where: { slug },
    include: {
      websites: {
        orderBy: { displayOrder: "asc" },
        include: {
          website: {
            select: {
              id: true,
              name: true,
              url: true,
              currentStatus: true,
              lastCheckedAt: true,
              healthChecks: {
                where: {
                  checkedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
                },
                orderBy: { checkedAt: "desc" },
                take: 50,
                select: {
                  isSuccess: true,
                  responseTimeMs: true,
                  checkedAt: true,
                },
              },
              incidents: {
                where: {
                  startedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
                },
                orderBy: { startedAt: "desc" },
                take: 10,
              },
            },
          },
        },
      },
    },
  });

  if (!statusPage || !statusPage.isPublic) {
    notFound();
  }

  const allWebsites = statusPage.websites.map((w) => w.website);
  const hasDown = allWebsites.some((w) => w.currentStatus === "DOWN");
  const hasDegraded = allWebsites.some((w) => w.currentStatus === "DEGRADED");
  const hasMaintenance = allWebsites.some((w) => w.currentStatus === "MAINTENANCE");

  let systemState: "OPERATIONAL" | "OUTAGE" | "DEGRADED" | "MAINTENANCE" = "OPERATIONAL";
  if (hasDown) systemState = "OUTAGE";
  else if (hasDegraded) systemState = "DEGRADED";
  else if (hasMaintenance) systemState = "MAINTENANCE";

  // Gather past incidents across all included websites
  const pastIncidents = allWebsites.flatMap((w) =>
    w.incidents.map((inc) => ({ ...inc, websiteName: w.name }))
  ).sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-10">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-100">{statusPage.title}</h1>
              {statusPage.description && (
                <p className="text-xs text-zinc-400 mt-0.5">{statusPage.description}</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-mono text-zinc-500 uppercase block">Powered By</span>
            <span className="text-xs font-bold text-zinc-300">
              Uptime<span className="text-emerald-400">X</span>
            </span>
          </div>
        </div>

        {/* Global System Status Banner */}
        <div
          className={`p-5 rounded-xl border flex items-center gap-4 ${
            systemState === "OPERATIONAL"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : systemState === "OUTAGE"
              ? "bg-red-500/10 border-red-500/30 text-red-400"
              : "bg-amber-500/10 border-amber-500/30 text-amber-400"
          }`}
        >
          {systemState === "OPERATIONAL" && (
            <CheckCircle2 className="h-7 w-7 text-emerald-400 shrink-0" />
          )}
          {systemState === "OUTAGE" && (
            <XCircle className="h-7 w-7 text-red-400 shrink-0 animate-pulse" />
          )}
          {systemState === "DEGRADED" && (
            <AlertTriangle className="h-7 w-7 text-amber-400 shrink-0" />
          )}
          {systemState === "MAINTENANCE" && (
            <Clock className="h-7 w-7 text-blue-400 shrink-0" />
          )}

          <div>
            <h2 className="text-base font-bold text-zinc-100">
              {systemState === "OPERATIONAL" && "All Systems Operational"}
              {systemState === "OUTAGE" && "Active Service Outage Detected"}
              {systemState === "DEGRADED" && "Degraded Performance on Some Systems"}
              {systemState === "MAINTENANCE" && "Scheduled Maintenance in Progress"}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Continuous deterministic health monitoring and verification.
            </p>
          </div>
        </div>

        {/* Monitored Services List */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider font-mono">
            Monitored Services
          </h3>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 divide-y divide-zinc-800/60">
            {allWebsites.map((site) => {
              const checks = site.healthChecks;
              const totalChecks = checks.length;
              const successful = checks.filter((c) => c.isSuccess).length;
              const uptime = totalChecks > 0 ? (successful / totalChecks) * 100 : 100;

              return (
                <div key={site.id} className="p-4 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        site.currentStatus === "OPERATIONAL"
                          ? "bg-emerald-400 shadow-sm shadow-emerald-400/50"
                          : site.currentStatus === "DOWN"
                          ? "bg-red-400 shadow-sm shadow-red-400/50 animate-pulse"
                          : "bg-amber-400"
                      }`}
                    />
                    <div>
                      <span className="font-semibold text-zinc-200 text-sm block">
                        {site.name}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-500">
                        24h Uptime: {formatUptime(uptime)}
                      </span>
                    </div>
                  </div>

                  <div>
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
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Past 30 Days Incident History */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider font-mono">
            Past Incident History (30 Days)
          </h3>
          {pastIncidents.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-zinc-800/80 bg-zinc-900/40 text-xs text-zinc-500">
              <CheckCircle2 className="h-6 w-6 text-emerald-400/60 mx-auto mb-2" />
              No incidents reported in the last 30 days. High reliability recorded.
            </div>
          ) : (
            <div className="space-y-3">
              {pastIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/60 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-zinc-200">{inc.websiteName}</span>
                      <span className="text-zinc-500">•</span>
                      <span className="text-zinc-400">{inc.failureReason}</span>
                    </div>
                    <Badge variant={inc.status === "RESOLVED" ? "success" : "destructive"}>
                      {inc.status}
                    </Badge>
                  </div>
                  {inc.resolutionSummary && (
                    <p className="text-zinc-300 bg-zinc-950/40 p-2.5 rounded-lg border border-zinc-800/60">
                      {inc.resolutionSummary}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-[11px] font-mono text-zinc-500">
                    <span>Detected: {new Date(inc.startedAt).toLocaleString()}</span>
                    {inc.durationSeconds && (
                      <span>Downtime: {formatDuration(inc.durationSeconds)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center pt-8 border-t border-zinc-900 text-xs text-zinc-500 font-mono">
          UptimeX Monitoring &bull; Automated Telemetry &bull; Real-time Verification
        </div>
      </div>
    </div>
  );
}
