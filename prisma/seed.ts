import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding UptimeX database...");

  // 1. Create or upsert default demo user
  const passwordHash = await bcrypt.hash("UptimeX2026!", 12);
  const user = await prisma.user.upsert({
    where: { email: "developer@uptimex.dev" },
    update: {},
    create: {
      name: "Alex Rivera",
      email: "developer@uptimex.dev",
      passwordHash,
      role: "ADMIN",
      notificationPreference: {
        create: {
          notifyOnDowntime: true,
          notifyOnRecovery: true,
          notifyOnRepeatedFailures: true,
          notifyOnSslExpiry: true,
          cooldownMinutes: 15,
        },
      },
      subscriptions: {
        create: {
          plan: "PRO",
          maxWebsites: 30,
          minIntervalMinutes: 1,
          status: "ACTIVE",
        },
      },
      telegramIntegration: {
        create: {
          botUsername: "UptimeXBot",
          chatTitle: "Alex Dev Channel",
          isConnected: false,
        },
      },
    },
  });

  console.log(`User created: ${user.email} (Alex Rivera)`);

  // 2. Create sample websites
  const site1 = await prisma.website.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000001",
      userId: user.id,
      name: "Production API Gateway",
      url: "https://httpbin.org/status/200",
      httpMethod: "GET",
      intervalMinutes: 1,
      timeoutMs: 8000,
      currentStatus: "OPERATIONAL",
      healthScore: 98.5,
      lastCheckedAt: new Date(),
      nextCheckAt: new Date(Date.now() + 60000),
      configuration: {
        create: {
          failureThreshold: 2,
          recoveryThreshold: 2,
          latencyThresholdMs: 1500,
        },
      },
      sslCertificate: {
        create: {
          issuer: "Amazon RSA 2048 M02",
          validFrom: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          validTo: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
          daysRemaining: 180,
          isValid: true,
        },
      },
    },
  });

  const site2 = await prisma.website.upsert({
    where: { id: "00000000-0000-0000-0000-000000000002" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000002",
      userId: user.id,
      name: "Marketing Frontend Web",
      url: "https://example.com",
      httpMethod: "GET",
      intervalMinutes: 5,
      timeoutMs: 10000,
      currentStatus: "OPERATIONAL",
      healthScore: 99.0,
      lastCheckedAt: new Date(),
      nextCheckAt: new Date(Date.now() + 300000),
      configuration: {
        create: {
          failureThreshold: 2,
          recoveryThreshold: 2,
          latencyThresholdMs: 2000,
        },
      },
      sslCertificate: {
        create: {
          issuer: "DigiCert Global Root G2",
          validFrom: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
          validTo: new Date(Date.now() + 240 * 24 * 60 * 60 * 1000),
          daysRemaining: 240,
          isValid: true,
        },
      },
    },
  });

  const site3 = await prisma.website.upsert({
    where: { id: "00000000-0000-0000-0000-000000000003" },
    update: {},
    create: {
      id: "00000000-0000-0000-0000-000000000003",
      userId: user.id,
      name: "Analytics Ingestion Service",
      url: "https://httpbin.org/status/502",
      httpMethod: "GET",
      intervalMinutes: 5,
      timeoutMs: 5000,
      currentStatus: "DOWN",
      healthScore: 54.0,
      lastCheckedAt: new Date(),
      consecutiveFailures: 3,
      nextCheckAt: new Date(Date.now() + 300000),
      configuration: {
        create: {
          failureThreshold: 2,
          recoveryThreshold: 2,
          latencyThresholdMs: 2000,
        },
      },
    },
  });

  // 3. Generate sample historical health checks for telemetry charts
  const now = Date.now();
  const checksToCreate = [];

  for (let i = 24; i >= 0; i--) {
    const timestamp = new Date(now - i * 3600 * 1000);
    // Site 1 checks (fast ~120-250ms)
    checksToCreate.push({
      websiteId: site1.id,
      statusCode: 200,
      responseTimeMs: Math.floor(120 + Math.random() * 80),
      isSuccess: true,
      checkedAt: timestamp,
    });
    // Site 2 checks (fast ~80-160ms)
    checksToCreate.push({
      websiteId: site2.id,
      statusCode: 200,
      responseTimeMs: Math.floor(80 + Math.random() * 60),
      isSuccess: true,
      checkedAt: timestamp,
    });
  }

  // Site 3 failures
  for (let i = 3; i >= 0; i--) {
    const timestamp = new Date(now - i * 600 * 1000);
    checksToCreate.push({
      websiteId: site3.id,
      statusCode: 502,
      responseTimeMs: Math.floor(300 + Math.random() * 150),
      isSuccess: false,
      errorType: "HTTP_502",
      errorMessage: "Server returned HTTP status 502 (Bad Gateway)",
      checkedAt: timestamp,
    });
  }

  await prisma.healthCheck.createMany({
    data: checksToCreate,
  });

  // 4. Create active incident for site 3
  await prisma.incident.create({
    data: {
      websiteId: site3.id,
      status: "INVESTIGATING",
      failureReason: "Server returned HTTP status 502 (Bad Gateway)",
      errorType: "HTTP_502",
      startedAt: new Date(now - 30 * 60 * 1000),
      detectedAt: new Date(now - 25 * 60 * 1000),
      failedChecksCount: 3,
      events: {
        create: [
          {
            status: "INVESTIGATING",
            message: "Downtime detected after 2 consecutive failed checks. Error: HTTP 502 Bad Gateway.",
            timestamp: new Date(now - 25 * 60 * 1000),
          },
        ],
      },
    },
  });

  // 5. Create a public status page
  await prisma.statusPage.upsert({
    where: { slug: "acme-cloud" },
    update: {},
    create: {
      userId: user.id,
      title: "Acme Cloud Services Status",
      slug: "acme-cloud",
      description: "Official real-time operational status for Acme API Gateway and Web Portal.",
      isPublic: true,
      websites: {
        create: [
          { websiteId: site1.id, displayOrder: 0 },
          { websiteId: site2.id, displayOrder: 1 },
          { websiteId: site3.id, displayOrder: 2 },
        ],
      },
    },
  });

  console.log("Database seeded successfully with sample websites, checks, incidents, and status page!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
