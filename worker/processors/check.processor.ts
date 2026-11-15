import { Job } from "bullmq";
import { prisma } from "@/lib/db/prisma";
import { performHealthCheck } from "@/services/monitoring/engine";
import { IncidentService } from "@/services/incidents/incident.service";
import { SslService } from "@/services/ssl/ssl.service";

export interface CheckJobData {
  websiteId: string;
  triggerType: "SCHEDULED" | "MANUAL";
}

/**
 * BullMQ processor for executing website monitoring health checks
 */
export async function processMonitoringCheck(job: Job<CheckJobData>) {
  const { websiteId } = job.data;

  // Retrieve website details and configuration
  const website = await prisma.website.findUnique({
    where: { id: websiteId },
    include: { configuration: true },
  });

  if (!website) {
    return { status: "SKIPPED", reason: "Website no longer exists" };
  }

  if (website.isPaused && job.data.triggerType !== "MANUAL") {
    return { status: "SKIPPED", reason: "Website monitoring is paused" };
  }

  // Execute health check
  const checkResult = await performHealthCheck({
    url: website.url,
    httpMethod: website.httpMethod,
    timeoutMs: website.timeoutMs,
    expectedStatusCodes: website.expectedStatusCodes,
    requestHeaders: website.configuration?.requestHeaders as Record<string, string> | null,
    requestBody: website.configuration?.requestBody,
    followRedirects: website.configuration?.followRedirects,
    maxRedirects: website.configuration?.maxRedirects,
  });

  // Process incident transitions, recovery, status updates, and notifications
  await IncidentService.handleCheckResult({
    websiteId: website.id,
    result: checkResult,
  });

  // Calculate next scheduled check timestamp
  const nextCheckAt = new Date(Date.now() + website.intervalMinutes * 60 * 1000);
  await prisma.website.update({
    where: { id: website.id },
    data: { nextCheckAt },
  });

  // If HTTPS and SSL check enabled, periodically verify SSL (e.g., once every 24h or if not checked)
  if (website.sslCheckEnabled && website.url.startsWith("https://")) {
    const existingCert = await prisma.sslCertificate.findUnique({
      where: { websiteId: website.id },
    });

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    if (!existingCert || existingCert.lastCheckedAt < oneDayAgo) {
      await SslService.checkAndUpdateWebsiteSsl(website.id);
    }
  }

  return {
    status: "COMPLETED",
    isSuccess: checkResult.isSuccess,
    statusCode: checkResult.statusCode,
    responseTimeMs: checkResult.responseTimeMs,
  };
}
