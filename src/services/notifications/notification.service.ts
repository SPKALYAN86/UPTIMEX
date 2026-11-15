import { prisma } from "@/lib/db/prisma";
import {
  getTelegramClientForUser,
  formatDowntimeAlert,
  formatRecoveryAlert,
  formatSslWarningAlert,
} from "@/lib/telegram/bot";

export class NotificationService {
  /**
   * Checks whether an alert is currently in a cooldown window to prevent alert fatigue.
   */
  static async isUnderCooldown(
    userId: string,
    websiteId: string,
    eventType: string,
    cooldownMinutes: number
  ): Promise<boolean> {
    if (cooldownMinutes <= 0) return false;

    const cooldownThreshold = new Date(Date.now() - cooldownMinutes * 60 * 1000);
    const recentLog = await prisma.notificationLog.findFirst({
      where: {
        userId,
        websiteId,
        eventType,
        sentAt: { gte: cooldownThreshold },
        status: "SENT",
      },
    });

    return !!recentLog;
  }

  /**
   * Dispatches a downtime alert
   */
  static async sendDowntimeAlert(params: {
    userId: string;
    websiteId: string;
    websiteName: string;
    url: string;
    statusCode?: number | null;
    errorReason: string;
    responseTimeMs?: number;
    incidentId: string;
  }) {
    try {
      const prefs = await prisma.notificationPreference.findUnique({
        where: { userId: params.userId },
      });

      if (prefs && !prefs.notifyOnDowntime) {
        return;
      }

      const cooldown = prefs?.cooldownMinutes ?? 15;
      const inCooldown = await this.isUnderCooldown(
        params.userId,
        params.websiteId,
        "DOWNTIME",
        cooldown
      );

      if (inCooldown) {
        return; // Suppress duplicate notification
      }

      const { client, chatId } = await getTelegramClientForUser(params.userId);
      if (!client || !chatId) {
        return;
      }

      const messageText = formatDowntimeAlert({
        websiteName: params.websiteName,
        url: params.url,
        statusCode: params.statusCode,
        errorReason: params.errorReason,
        responseTimeMs: params.responseTimeMs,
        detectedAt: new Date(),
        incidentId: params.incidentId,
      });

      try {
        await client.sendMessage({ chatId, text: messageText });
        await prisma.notificationLog.create({
          data: {
            userId: params.userId,
            websiteId: params.websiteId,
            incidentId: params.incidentId,
            channel: "TELEGRAM",
            recipient: chatId,
            eventType: "DOWNTIME",
            title: `Website DOWN: ${params.websiteName}`,
            message: messageText,
            status: "SENT",
          },
        });
      } catch (err: any) {
        await prisma.notificationLog.create({
          data: {
            userId: params.userId,
            websiteId: params.websiteId,
            incidentId: params.incidentId,
            channel: "TELEGRAM",
            recipient: chatId,
            eventType: "DOWNTIME",
            title: `Website DOWN: ${params.websiteName}`,
            message: messageText,
            status: "FAILED",
            error: err.message,
          },
        });
      }
    } catch (e) {
      console.error("Failed to send downtime alert:", e);
    }
  }

  /**
   * Dispatches a recovery alert
   */
  static async sendRecoveryAlert(params: {
    userId: string;
    websiteId: string;
    websiteName: string;
    url: string;
    durationSeconds?: number | null;
    responseTimeMs?: number;
    incidentId: string;
  }) {
    try {
      const prefs = await prisma.notificationPreference.findUnique({
        where: { userId: params.userId },
      });

      if (prefs && !prefs.notifyOnRecovery) {
        return;
      }

      const { client, chatId } = await getTelegramClientForUser(params.userId);
      if (!client || !chatId) {
        return;
      }

      const messageText = formatRecoveryAlert({
        websiteName: params.websiteName,
        url: params.url,
        durationSeconds: params.durationSeconds,
        recoveredAt: new Date(),
        responseTimeMs: params.responseTimeMs,
      });

      try {
        await client.sendMessage({ chatId, text: messageText });
        await prisma.notificationLog.create({
          data: {
            userId: params.userId,
            websiteId: params.websiteId,
            incidentId: params.incidentId,
            channel: "TELEGRAM",
            recipient: chatId,
            eventType: "RECOVERY",
            title: `Website RECOVERED: ${params.websiteName}`,
            message: messageText,
            status: "SENT",
          },
        });
      } catch (err: any) {
        await prisma.notificationLog.create({
          data: {
            userId: params.userId,
            websiteId: params.websiteId,
            incidentId: params.incidentId,
            channel: "TELEGRAM",
            recipient: chatId,
            eventType: "RECOVERY",
            title: `Website RECOVERED: ${params.websiteName}`,
            message: messageText,
            status: "FAILED",
            error: err.message,
          },
        });
      }
    } catch (e) {
      console.error("Failed to send recovery alert:", e);
    }
  }

  /**
   * Dispatches SSL certificate warning alert
   */
  static async sendSslExpiryAlert(params: {
    userId: string;
    websiteId: string;
    websiteName: string;
    url: string;
    daysRemaining: number;
    validTo: Date;
    issuer?: string | null;
  }) {
    try {
      const prefs = await prisma.notificationPreference.findUnique({
        where: { userId: params.userId },
      });

      if (prefs && !prefs.notifyOnSslExpiry) {
        return;
      }

      const { client, chatId } = await getTelegramClientForUser(params.userId);
      if (!client || !chatId) return;

      const messageText = formatSslWarningAlert(params);

      try {
        await client.sendMessage({ chatId, text: messageText });
        await prisma.notificationLog.create({
          data: {
            userId: params.userId,
            websiteId: params.websiteId,
            channel: "TELEGRAM",
            recipient: chatId,
            eventType: "SSL_EXPIRY",
            title: `SSL Expiration Warning: ${params.websiteName}`,
            message: messageText,
            status: "SENT",
          },
        });
      } catch (err: any) {
        await prisma.notificationLog.create({
          data: {
            userId: params.userId,
            websiteId: params.websiteId,
            channel: "TELEGRAM",
            recipient: chatId,
            eventType: "SSL_EXPIRY",
            title: `SSL Expiration Warning: ${params.websiteName}`,
            message: messageText,
            status: "FAILED",
            error: err.message,
          },
        });
      }
    } catch (e) {
      console.error("Failed to send SSL alert:", e);
    }
  }
}
