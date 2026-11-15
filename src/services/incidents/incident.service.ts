import { prisma } from "@/lib/db/prisma";
import { NotificationService } from "../notifications/notification.service";
import { HealthCheckResult } from "../monitoring/engine";

export class IncidentService {
  /**
   * Checks if website is currently inside an active maintenance window
   */
  static async isUnderMaintenance(websiteId: string): Promise<boolean> {
    const now = new Date();
    const activeWindow = await prisma.maintenanceWindow.findFirst({
      where: {
        websiteId,
        startsAt: { lte: now },
        endsAt: { gte: now },
      },
    });
    return !!activeWindow;
  }

  /**
   * Processes a health check result: updates consecutive counters, handles incident creation/resolution,
   * updates website status, and dispatches alerts.
   */
  static async handleCheckResult(params: {
    websiteId: string;
    result: HealthCheckResult;
  }) {
    const { websiteId, result } = params;

    const website = await prisma.website.findUnique({
      where: { id: websiteId },
      include: {
        configuration: true,
        user: true,
      },
    });

    if (!website) return;

    // 1. Record the health check in the database
    await prisma.healthCheck.create({
      data: {
        websiteId,
        statusCode: result.statusCode,
        responseTimeMs: result.responseTimeMs,
        isSuccess: result.isSuccess,
        errorType: result.errorType,
        errorMessage: result.errorMessage,
        ipAddress: result.ipAddress,
      },
    });

    const isMaintenance = await this.isUnderMaintenance(websiteId);
    const failureThreshold = website.configuration?.failureThreshold ?? 2;
    const recoveryThreshold = website.configuration?.recoveryThreshold ?? 2;
    const latencyThreshold = website.configuration?.latencyThresholdMs ?? 2000;

    // Find if there is an ongoing (unresolved) incident
    const activeIncident = await prisma.incident.findFirst({
      where: {
        websiteId,
        status: { in: ["INVESTIGATING", "IDENTIFIED", "MONITORING"] },
      },
      orderBy: { startedAt: "desc" },
    });

    // =========================================================================
    // CASE A: Health check FAILED
    // =========================================================================
    if (!result.isSuccess) {
      const consecutiveFailures = website.consecutiveFailures + 1;
      const consecutiveSuccesses = 0;

      // If under maintenance, do not create incident or dispatch alerts
      if (isMaintenance) {
        await prisma.website.update({
          where: { id: websiteId },
          data: {
            currentStatus: "MAINTENANCE",
            lastCheckedAt: new Date(),
            consecutiveFailures,
            consecutiveSuccesses,
          },
        });
        return;
      }

      // Check if failure threshold reached
      if (consecutiveFailures >= failureThreshold) {
        if (!activeIncident) {
          // CREATE NEW INCIDENT
          const newIncident = await prisma.incident.create({
            data: {
              websiteId,
              status: "INVESTIGATING",
              failureReason: result.errorMessage || "Website is unreachable",
              errorType: result.errorType,
              startedAt: new Date(),
              detectedAt: new Date(),
              failedChecksCount: consecutiveFailures,
              events: {
                create: {
                  status: "INVESTIGATING",
                  message: `Downtime detected after ${consecutiveFailures} consecutive failed checks. Error: ${result.errorMessage || result.errorType}`,
                },
              },
            },
          });

          // Update website status to DOWN
          await prisma.website.update({
            where: { id: websiteId },
            data: {
              currentStatus: "DOWN",
              lastCheckedAt: new Date(),
              consecutiveFailures,
              consecutiveSuccesses,
            },
          });

          // Dispatch Telegram downtime alert
          await NotificationService.sendDowntimeAlert({
            userId: website.userId,
            websiteId: website.id,
            websiteName: website.name,
            url: website.url,
            statusCode: result.statusCode,
            errorReason: result.errorMessage || result.errorType || "Unreachable",
            responseTimeMs: result.responseTimeMs,
            incidentId: newIncident.id,
          });
        } else {
          // Increment failed checks counter on existing incident
          await prisma.incident.update({
            where: { id: activeIncident.id },
            data: {
              failedChecksCount: { increment: 1 },
              errorType: result.errorType || activeIncident.errorType,
            },
          });

          // Ensure website status remains DOWN
          await prisma.website.update({
            where: { id: websiteId },
            data: {
              currentStatus: "DOWN",
              lastCheckedAt: new Date(),
              consecutiveFailures,
              consecutiveSuccesses,
            },
          });
        }
      } else {
        // Not reached failure threshold yet (e.g. 1 transient failure)
        await prisma.website.update({
          where: { id: websiteId },
          data: {
            lastCheckedAt: new Date(),
            consecutiveFailures,
            consecutiveSuccesses,
          },
        });
      }
    }

    // =========================================================================
    // CASE B: Health check SUCCEEDED
    // =========================================================================
    else {
      const consecutiveSuccesses = website.consecutiveSuccesses + 1;
      const consecutiveFailures = 0;

      if (isMaintenance) {
        await prisma.website.update({
          where: { id: websiteId },
          data: {
            currentStatus: "MAINTENANCE",
            lastCheckedAt: new Date(),
            consecutiveFailures,
            consecutiveSuccesses,
          },
        });
        return;
      }

      // If there was an active incident
      if (activeIncident) {
        if (consecutiveSuccesses >= recoveryThreshold) {
          // RESOLVE THE INCIDENT
          const now = new Date();
          const durationSeconds = Math.max(
            1,
            Math.round((now.getTime() - new Date(activeIncident.startedAt).getTime()) / 1000)
          );

          await prisma.incident.update({
            where: { id: activeIncident.id },
            data: {
              status: "RESOLVED",
              resolvedAt: now,
              durationSeconds,
              resolutionSummary: `Website recovered and passed ${consecutiveSuccesses} consecutive health checks. Response time: ${result.responseTimeMs}ms.`,
              events: {
                create: {
                  status: "RESOLVED",
                  message: `Service restored. Health checks stabilized at ${result.responseTimeMs}ms latency.`,
                },
              },
            },
          });

          // Status determination: OPERATIONAL or DEGRADED if response time is high
          const newStatus =
            result.responseTimeMs > latencyThreshold ? "DEGRADED" : "OPERATIONAL";

          await prisma.website.update({
            where: { id: websiteId },
            data: {
              currentStatus: newStatus,
              lastCheckedAt: now,
              consecutiveFailures: 0,
              consecutiveSuccesses,
            },
          });

          // Dispatch recovery alert
          await NotificationService.sendRecoveryAlert({
            userId: website.userId,
            websiteId: website.id,
            websiteName: website.name,
            url: website.url,
            durationSeconds,
            responseTimeMs: result.responseTimeMs,
            incidentId: activeIncident.id,
          });
        } else {
          // Waiting for more successes to confirm recovery
          await prisma.incident.update({
            where: { id: activeIncident.id },
            data: { status: "MONITORING" },
          });

          await prisma.website.update({
            where: { id: websiteId },
            data: {
              lastCheckedAt: new Date(),
              consecutiveFailures: 0,
              consecutiveSuccesses,
            },
          });
        }
      } else {
        // Normal operational check
        const newStatus =
          result.responseTimeMs > latencyThreshold ? "DEGRADED" : "OPERATIONAL";

        await prisma.website.update({
          where: { id: websiteId },
          data: {
            currentStatus: newStatus,
            lastCheckedAt: new Date(),
            consecutiveFailures: 0,
            consecutiveSuccesses,
          },
        });
      }
    }
  }
}
