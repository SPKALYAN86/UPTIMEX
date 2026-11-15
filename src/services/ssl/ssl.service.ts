import tls from "tls";
import { prisma } from "@/lib/db/prisma";
import { NotificationService } from "../notifications/notification.service";

export interface SslCheckResult {
  isValid: boolean;
  issuer?: string;
  validFrom?: Date;
  validTo?: Date;
  daysRemaining?: number;
  selfSigned?: boolean;
  subjectAltNames?: string[];
  error?: string;
}

export class SslService {
  /**
   * Connects via TLS to examine certificate details directly from the target domain.
   */
  static async checkCertificate(hostname: string, port = 443): Promise<SslCheckResult> {
    return new Promise((resolve) => {
      const cleanHost = hostname.replace(/^https?:\/\//, "").split("/")[0].split(":")[0];

      const socket = tls.connect(
        {
          host: cleanHost,
          port,
          servername: cleanHost,
          rejectUnauthorized: false, // We check authorization ourselves so we can capture expired/self-signed certs
          timeout: 10000,
        },
        () => {
          try {
            const cert = socket.getPeerCertificate(true);
            if (!cert || !cert.valid_to) {
              socket.destroy();
              return resolve({ isValid: false, error: "No peer certificate returned" });
            }

            const validFrom = new Date(cert.valid_from);
            const validTo = new Date(cert.valid_to);
            const now = new Date();
            const daysRemaining = Math.max(
              0,
              Math.floor((validTo.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
            );

            const isExpired = now.getTime() > validTo.getTime();
            const selfSigned = cert.issuer && cert.subject && cert.issuer.CN === cert.subject.CN;
            const authorized = socket.authorized && !isExpired;

            let subjectAltNames: string[] = [];
            if (cert.subjectaltname) {
              subjectAltNames = cert.subjectaltname
                .split(",")
                .map((s) => s.trim().replace(/^DNS:/, ""));
            }

            const rawIssuer = cert.issuer?.O || cert.issuer?.CN || "Unknown Issuer";
            const issuer = Array.isArray(rawIssuer) ? rawIssuer.join(", ") : String(rawIssuer);

            socket.destroy();
            return resolve({
              isValid: authorized,
              issuer,
              validFrom,
              validTo,
              daysRemaining,
              selfSigned: !!selfSigned,
              subjectAltNames,
            });
          } catch (err: any) {
            socket.destroy();
            return resolve({ isValid: false, error: err.message });
          }
        }
      );

      socket.on("error", (err) => {
        socket.destroy();
        resolve({ isValid: false, error: err.message });
      });

      socket.on("timeout", () => {
        socket.destroy();
        resolve({ isValid: false, error: "TLS connection timed out" });
      });
    });
  }

  /**
   * Checks SSL for a website, updates database record, and alerts if expiring soon.
   */
  static async checkAndUpdateWebsiteSsl(websiteId: string) {
    const website = await prisma.website.findUnique({
      where: { id: websiteId },
      include: { sslCertificate: true, user: true },
    });

    if (!website || !website.url.startsWith("https://")) {
      return;
    }

    try {
      const parsed = new URL(website.url);
      const res = await this.checkCertificate(parsed.hostname, parsed.port ? Number(parsed.port) : 443);

      if (!res.validTo || res.daysRemaining === undefined) {
        return;
      }

      const existing = website.sslCertificate;
      const days = res.daysRemaining;

      // Determine alert flags (30, 14, 7, 3 days)
      const shouldAlert30 = days <= 30 && (!existing || !existing.alertSent30);
      const shouldAlert14 = days <= 14 && (!existing || !existing.alertSent14);
      const shouldAlert7 = days <= 7 && (!existing || !existing.alertSent7);
      const shouldAlert3 = days <= 3 && (!existing || !existing.alertSent3);

      const needsAlert = shouldAlert30 || shouldAlert14 || shouldAlert7 || shouldAlert3;

      await prisma.sslCertificate.upsert({
        where: { websiteId },
        update: {
          issuer: res.issuer,
          validFrom: res.validFrom,
          validTo: res.validTo,
          daysRemaining: days,
          isValid: res.isValid,
          selfSigned: res.selfSigned || false,
          subjectAltNames: Array.isArray(res.subjectAltNames) ? res.subjectAltNames.join(",") : (res.subjectAltNames || ""),
          lastCheckedAt: new Date(),
          alertSent30: existing ? existing.alertSent30 || shouldAlert30 : shouldAlert30,
          alertSent14: existing ? existing.alertSent14 || shouldAlert14 : shouldAlert14,
          alertSent7: existing ? existing.alertSent7 || shouldAlert7 : shouldAlert7,
          alertSent3: existing ? existing.alertSent3 || shouldAlert3 : shouldAlert3,
        },
        create: {
          websiteId,
          issuer: res.issuer,
          validFrom: res.validFrom,
          validTo: res.validTo,
          daysRemaining: days,
          isValid: res.isValid,
          selfSigned: res.selfSigned || false,
          subjectAltNames: Array.isArray(res.subjectAltNames) ? res.subjectAltNames.join(",") : (res.subjectAltNames || ""),
          lastCheckedAt: new Date(),
          alertSent30: shouldAlert30,
          alertSent14: shouldAlert14,
          alertSent7: shouldAlert7,
          alertSent3: shouldAlert3,
        },
      });

      if (needsAlert) {
        await NotificationService.sendSslExpiryAlert({
          userId: website.userId,
          websiteId: website.id,
          websiteName: website.name,
          url: website.url,
          daysRemaining: days,
          validTo: res.validTo,
          issuer: res.issuer,
        });
      }
    } catch (e) {
      console.error("SSL update error for website:", websiteId, e);
    }
  }
}
