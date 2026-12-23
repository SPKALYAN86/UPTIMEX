import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { formatUptime, formatDuration } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle, Clock } from "lucide-react";
import { Logo } from "@/components/logo";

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
  const pastIncidents = allWebsites
    .flatMap((w) => w.incidents.map((inc) => ({ ...inc, websiteName: w.name })))
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  const bannerCopy = {
    OPERATIONAL: {
      title: "Everything looks fine.",
      sub: "All services are answering normally.",
    },
    OUTAGE: {
      title: "Something is down right now.",
      sub: "We're looking into it. Details will appear below as we learn more.",
    },
    DEGRADED: {
      title: "Some services are running slow.",
      sub: "Things are still responding, just not as quickly as usual.",
    },
    MAINTENANCE: {
      title: "Planned maintenance in progress.",
      sub: "Some services may be briefly unavailable while we work on them.",
    },
  }[systemState];

  return (
    <div className="grain min-h-screen bg-paper px-4 py-10 text-ink sm:px-6 sm:py-14">
      <div className="mx-auto max-w-3xl space-y-10">
        {/* Brand header */}
        <header className="flex items-end justify-between gap-4 border-b border-ink/15 pb-6">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-clay-700">
              Service status
            </p>
            <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
              {statusPage.title}
            </h1>
            {statusPage.description && (
              <p className="mt-1.5 text-sm text-ink-soft">{statusPage.description}</p>
            )}
          </div>
          <Logo className="hidden sm:inline-flex" />
        </header>

        {/* Overall state */}
        <section
          className={`flex items-start gap-4 rounded-2xl border p-5 sm:p-6 ${
            systemState === "OPERATIONAL"
              ? "border-emerald-600/25 bg-emerald-500/10"
              : systemState === "OUTAGE"
              ? "border-red-800/25 bg-red-500/10"
              : "border-amber-700/25 bg-amber-500/10"
          }`}
        >
          {systemState === "OPERATIONAL" && (
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
          )}
          {systemState === "OUTAGE" && (
            <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-700" />
          )}
          {(systemState === "DEGRADED" || systemState === "MAINTENANCE") && (
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
          )}
          <div>
            <h2 className="font-display text-xl font-medium text-ink">{bannerCopy.title}</h2>
            <p className="mt-1 text-sm text-ink-soft">{bannerCopy.sub}</p>
          </div>
        </section>

        {/* Services */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Services
          </h2>
          <div className="divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-paper-light">
            {allWebsites.map((site) => {
              const checks = [...site.healthChecks].reverse().slice(-40);
              const totalChecks = site.healthChecks.length;
              const successful = site.healthChecks.filter((c) => c.isSuccess).length;
              const uptime = totalChecks > 0 ? (successful / totalChecks) * 100 : 100;

              return (
                <div key={site.id} className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          site.currentStatus === "OPERATIONAL"
                            ? "bg-emerald-600"
                            : site.currentStatus === "DOWN"
                            ? "bg-red-600"
                            : site.currentStatus === "DEGRADED"
                            ? "bg-amber-600"
                            : "bg-sky-600"
                        }`}
                      />
                      <span className="font-medium text-ink">{site.name}</span>
                    </div>
                    <span className="text-xs text-ink-muted">
                      {site.currentStatus === "OPERATIONAL" && "Operational"}
                      {site.currentStatus === "DOWN" && "Down"}
                      {site.currentStatus === "DEGRADED" && "Slow"}
                      {site.currentStatus === "MAINTENANCE" && "Maintenance"}
                      {site.currentStatus === "PAUSED" && "Paused"}
                    </span>
                  </div>

                  {checks.length > 0 && (
                    <div className="mt-4 flex h-7 items-stretch gap-[3px]">
                      {checks.map((chk, i) => (
                        <span
                          key={i}
                          title={`${chk.isSuccess ? "Up" : "Failed"} · ${chk.responseTimeMs} ms · ${new Date(
                            chk.checkedAt
                          ).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                          className={`flex-1 rounded-[2px] ${
                            chk.isSuccess ? "bg-emerald-500/65" : "bg-red-500/70"
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted">
                    <span>24 hours ago</span>
                    <span className="font-mono">{formatUptime(uptime)} uptime today</span>
                    <span>Now</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Incident history */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            Past incidents &middot; last 30 days
          </h2>
          {pastIncidents.length === 0 ? (
            <div className="rounded-2xl border border-ink/10 bg-paper-light p-8 text-center">
              <CheckCircle2 className="mx-auto mb-2 h-6 w-6 text-emerald-600/70" />
              <p className="text-sm text-ink-soft">
                No incidents in the last 30 days. Nice and quiet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pastIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="space-y-2 rounded-2xl border border-ink/10 bg-paper-light p-5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink">{inc.websiteName}</span>
                      <span className="text-ink-muted">&middot;</span>
                      <span className="text-ink-soft">{inc.failureReason}</span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        inc.status === "RESOLVED"
                          ? "bg-emerald-500/15 text-emerald-800"
                          : "bg-red-500/15 text-red-800"
                      }`}
                    >
                      {inc.status === "RESOLVED" ? "Resolved" : "Ongoing"}
                    </span>
                  </div>
                  {inc.resolutionSummary && (
                    <p className="rounded-lg bg-ink/[0.04] p-3 text-xs leading-relaxed text-ink-soft">
                      {inc.resolutionSummary}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 font-mono text-[11px] text-ink-muted">
                    <span>Detected {new Date(inc.startedAt).toLocaleString()}</span>
                    {inc.durationSeconds && (
                      <span>Lasted {formatDuration(inc.durationSeconds)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="flex flex-col items-center gap-2 border-t border-ink/15 pt-6 text-center text-xs text-ink-muted">
          <Logo />
          <p>Checks run automatically every few minutes. Page updates every minute.</p>
        </footer>
      </div>
    </div>
  );
}
