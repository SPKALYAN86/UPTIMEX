import { prisma } from "@/lib/db/prisma";
import { getMonitoringQueue } from "@/lib/redis/bull";

export class MonitoringScheduler {
  private isRunning = false;
  private intervalTimer: NodeJS.Timeout | null = null;

  /**
   * Scans database for websites due for a health check and enqueues jobs
   */
  async scheduleDueChecks() {
    if (this.isRunning) return;
    this.isRunning = true;

    try {
      const now = new Date();
      const dueWebsites = await prisma.website.findMany({
        where: {
          isPaused: false,
          OR: [
            { nextCheckAt: { lte: now } },
            { nextCheckAt: null },
          ],
        },
        select: { id: true, intervalMinutes: true },
      });

      if (dueWebsites.length === 0) {
        return;
      }

      const queue = getMonitoringQueue();

      for (const site of dueWebsites) {
        // Compute deduplication key by minute epoch
        const minuteBucket = Math.floor(Date.now() / 60000);
        const jobId = `check:${site.id}:${minuteBucket}`;

        try {
          await queue.add(
            "run-health-check",
            { websiteId: site.id, triggerType: "SCHEDULED" },
            {
              jobId,
              removeOnComplete: true,
              removeOnFail: true,
            }
          );
        } catch {
          // Job already in queue (deduplication)
        }
      }
    } catch (err) {
      console.error("[Scheduler] Error scheduling checks:", err);
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Starts periodic scheduler loop (runs every 10 seconds)
   */
  start(intervalMs = 10000) {
    console.log(`[Scheduler] Started. Scanning every ${intervalMs / 1000} seconds...`);
    this.scheduleDueChecks();
    this.intervalTimer = setInterval(() => {
      this.scheduleDueChecks();
    }, intervalMs);
  }

  stop() {
    if (this.intervalTimer) {
      clearInterval(this.intervalTimer);
      this.intervalTimer = null;
      console.log("[Scheduler] Stopped.");
    }
  }
}
