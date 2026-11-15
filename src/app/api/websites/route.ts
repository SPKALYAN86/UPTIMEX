import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { validateTargetUrl } from "@/lib/security/ssrf";
import { performHealthCheck } from "@/services/monitoring/engine";
import { IncidentService } from "@/services/incidents/incident.service";
import { SslService } from "@/services/ssl/ssl.service";

const createWebsiteSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  url: z.string().url("Must be a valid URL"),
  httpMethod: z.enum(["GET", "POST", "HEAD", "PUT", "PATCH", "DELETE"]).default("GET"),
  intervalMinutes: z.coerce.number().min(1).max(60).default(5),
  timeoutMs: z.coerce.number().min(1000).max(30000).default(10000),
  expectedStatusCodes: z.array(z.number()).default([200, 201, 204, 301, 302]),
  sslCheckEnabled: z.boolean().default(true),
  // Optional configuration
  retryAttempts: z.coerce.number().min(0).max(5).default(2),
  failureThreshold: z.coerce.number().min(1).max(10).default(2),
  recoveryThreshold: z.coerce.number().min(1).max(10).default(2),
  latencyThresholdMs: z.coerce.number().min(100).max(10000).default(2000),
  followRedirects: z.boolean().default(true),
});

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const websites = await prisma.website.findMany({
      where: { userId: session.userId },
      include: {
        configuration: true,
        sslCertificate: {
          select: {
            isValid: true,
            daysRemaining: true,
            issuer: true,
            validTo: true,
          },
        },
        _count: {
          select: {
            incidents: {
              where: { status: { not: "RESOLVED" } },
            },
            healthChecks: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ websites });
  } catch (err: any) {
    console.error("GET websites error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = createWebsiteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check user's subscription limits
    const subscription = await prisma.subscription.findFirst({
      where: { userId: session.userId, status: "ACTIVE" },
    });

    const maxSites = subscription?.maxWebsites ?? 5;
    const currentCount = await prisma.website.count({
      where: { userId: session.userId },
    });

    if (currentCount >= maxSites) {
      return NextResponse.json(
        {
          error: `Subscription limit reached. Your current plan allows monitoring up to ${maxSites} websites.`,
        },
        { status: 403 }
      );
    }

    // SSRF Validation
    const ssrfCheck = await validateTargetUrl(data.url);
    if (!ssrfCheck.isValid) {
      return NextResponse.json(
        { error: ssrfCheck.error || "URL violates SSRF security policies" },
        { status: 400 }
      );
    }

    // Create website with configuration
    const website = await prisma.website.create({
      data: {
        userId: session.userId,
        name: data.name,
        url: data.url,
        httpMethod: data.httpMethod,
        intervalMinutes: data.intervalMinutes,
        timeoutMs: data.timeoutMs,
        expectedStatusCodes: Array.isArray(data.expectedStatusCodes)
          ? data.expectedStatusCodes.join(",")
          : String(data.expectedStatusCodes || "200,201,204,301,302"),
        sslCheckEnabled: data.sslCheckEnabled,
        nextCheckAt: new Date(), // Immediate initial check
        configuration: {
          create: {
            retryAttempts: data.retryAttempts,
            failureThreshold: data.failureThreshold,
            recoveryThreshold: data.recoveryThreshold,
            latencyThresholdMs: data.latencyThresholdMs,
            followRedirects: data.followRedirects,
          },
        },
      },
      include: {
        configuration: true,
      },
    });

    // Execute immediate baseline health check
    const initialCheck = await performHealthCheck({
      url: website.url,
      httpMethod: website.httpMethod,
      timeoutMs: website.timeoutMs,
      expectedStatusCodes: website.expectedStatusCodes,
    });

    await IncidentService.handleCheckResult({
      websiteId: website.id,
      result: initialCheck,
    });

    // Check SSL if https
    if (website.sslCheckEnabled && website.url.startsWith("https://")) {
      await SslService.checkAndUpdateWebsiteSsl(website.id);
    }

    const updatedWebsite = await prisma.website.findUnique({
      where: { id: website.id },
      include: {
        configuration: true,
        sslCertificate: true,
      },
    });

    return NextResponse.json({ website: updatedWebsite }, { status: 201 });
  } catch (err: any) {
    console.error("POST website error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
