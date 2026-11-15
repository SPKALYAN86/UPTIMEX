import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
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
                healthScore: true,
                healthChecks: {
                  where: {
                    checkedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
                  },
                  orderBy: { checkedAt: "asc" },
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
                  select: {
                    id: true,
                    status: true,
                    failureReason: true,
                    startedAt: true,
                    resolvedAt: true,
                    durationSeconds: true,
                    resolutionSummary: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!statusPage || !statusPage.isPublic) {
      return NextResponse.json({ error: "Status page not found" }, { status: 404 });
    }

    // Determine overall system status
    const allWebsites = statusPage.websites.map((w) => w.website);
    const hasDown = allWebsites.some((w) => w.currentStatus === "DOWN");
    const hasDegraded = allWebsites.some((w) => w.currentStatus === "DEGRADED");
    const hasMaintenance = allWebsites.some((w) => w.currentStatus === "MAINTENANCE");

    let systemStatus = "ALL_SYSTEMS_OPERATIONAL";
    let systemStatusLabel = "All Systems Operational";

    if (hasDown) {
      systemStatus = "MAJOR_OUTAGE";
      systemStatusLabel = "Active System Outage Detected";
    } else if (hasDegraded) {
      systemStatus = "DEGRADED_PERFORMANCE";
      systemStatusLabel = "Degraded Performance on Some Systems";
    } else if (hasMaintenance) {
      systemStatus = "UNDER_MAINTENANCE";
      systemStatusLabel = "Scheduled Maintenance in Progress";
    }

    // Compute uptime % for each website
    const sanitizedWebsites = allWebsites.map((site) => {
      const checks = site.healthChecks;
      const totalChecks = checks.length;
      const upChecks = checks.filter((c) => c.isSuccess).length;
      const uptime24h = totalChecks > 0 ? (upChecks / totalChecks) * 100 : 100;

      const avgLatency =
        totalChecks > 0
          ? Math.round(checks.reduce((acc, c) => acc + c.responseTimeMs, 0) / totalChecks)
          : 0;

      return {
        id: site.id,
        name: site.name,
        currentStatus: site.currentStatus,
        lastCheckedAt: site.lastCheckedAt,
        uptime24h: Math.round(uptime24h * 100) / 100,
        avgLatencyMs: avgLatency,
        activeIncidents: site.incidents.filter((i) => i.status !== "RESOLVED"),
        pastIncidents: site.incidents.filter((i) => i.status === "RESOLVED"),
        recentCheckSamples: checks.slice(-30).map((c) => ({
          isSuccess: c.isSuccess,
          responseTimeMs: c.responseTimeMs,
          checkedAt: c.checkedAt,
        })),
      };
    });

    return NextResponse.json({
      statusPage: {
        title: statusPage.title,
        slug: statusPage.slug,
        description: statusPage.description,
        primaryColor: statusPage.primaryColor,
        showUptime: statusPage.showUptime,
        showLatency: statusPage.showLatency,
        systemStatus,
        systemStatusLabel,
        websites: sanitizedWebsites,
      },
    });
  } catch (err: any) {
    console.error("GET public status error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
