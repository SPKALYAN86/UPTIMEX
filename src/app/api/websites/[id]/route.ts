import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, verifyWebsiteOwnership } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { validateTargetUrl } from "@/lib/security/ssrf";

const updateWebsiteSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  url: z.string().url().optional(),
  httpMethod: z.enum(["GET", "POST", "HEAD", "PUT", "PATCH", "DELETE"]).optional(),
  intervalMinutes: z.coerce.number().min(1).max(60).optional(),
  timeoutMs: z.coerce.number().min(1000).max(30000).optional(),
  expectedStatusCodes: z.array(z.number()).optional(),
  isPaused: z.boolean().optional(),
  sslCheckEnabled: z.boolean().optional(),
  failureThreshold: z.coerce.number().min(1).max(10).optional(),
  recoveryThreshold: z.coerce.number().min(1).max(10).optional(),
  latencyThresholdMs: z.coerce.number().min(100).max(10000).optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const website = await prisma.website.findUnique({
      where: { id: params.id },
      include: {
        configuration: true,
        sslCertificate: true,
        incidents: {
          orderBy: { startedAt: "desc" },
          take: 5,
        },
        _count: {
          select: {
            healthChecks: true,
            incidents: true,
          },
        },
      },
    });

    if (!website || website.userId !== session.userId) {
      return NextResponse.json({ error: "Website not found" }, { status: 404 });
    }

    return NextResponse.json({ website });
  } catch (err: any) {
    console.error("GET website error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const website = await verifyWebsiteOwnership(params.id, session.userId);
    if (!website) {
      return NextResponse.json({ error: "Website not found" }, { status: 404 });
    }

    const body = await req.json();
    const result = updateWebsiteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const data = result.data;

    // If URL is changed, validate SSRF
    if (data.url && data.url !== website.url) {
      const ssrfCheck = await validateTargetUrl(data.url);
      if (!ssrfCheck.isValid) {
        return NextResponse.json(
          { error: ssrfCheck.error || "URL violates SSRF security policy" },
          { status: 400 }
        );
      }
    }

    // Determine status if pausing or resuming
    let currentStatus = website.currentStatus;
    if (data.isPaused !== undefined) {
      currentStatus = data.isPaused ? "PAUSED" : "OPERATIONAL";
    }

    const updated = await prisma.website.update({
      where: { id: params.id },
      data: {
        name: data.name,
        url: data.url,
        httpMethod: data.httpMethod,
        intervalMinutes: data.intervalMinutes,
        timeoutMs: data.timeoutMs,
        expectedStatusCodes: data.expectedStatusCodes
          ? (Array.isArray(data.expectedStatusCodes) ? data.expectedStatusCodes.join(",") : String(data.expectedStatusCodes))
          : undefined,
        isPaused: data.isPaused,
        sslCheckEnabled: data.sslCheckEnabled,
        currentStatus,
        configuration: {
          update: {
            failureThreshold: data.failureThreshold,
            recoveryThreshold: data.recoveryThreshold,
            latencyThresholdMs: data.latencyThresholdMs,
          },
        },
      },
      include: {
        configuration: true,
        sslCertificate: true,
      },
    });

    return NextResponse.json({ website: updated });
  } catch (err: any) {
    console.error("PATCH website error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const website = await verifyWebsiteOwnership(params.id, session.userId);
    if (!website) {
      return NextResponse.json({ error: "Website not found" }, { status: 404 });
    }

    await prisma.website.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Website deleted successfully" });
  } catch (err: any) {
    console.error("DELETE website error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
