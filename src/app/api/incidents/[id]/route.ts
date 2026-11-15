import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const updateIncidentSchema = z.object({
  status: z.enum(["INVESTIGATING", "IDENTIFIED", "MONITORING", "RESOLVED"]).optional(),
  resolutionSummary: z.string().max(1000).optional(),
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

    const incident = await prisma.incident.findUnique({
      where: { id: params.id },
      include: {
        website: {
          select: { id: true, name: true, url: true, currentStatus: true, userId: true },
        },
        events: {
          orderBy: { timestamp: "asc" },
        },
        aiExplanations: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!incident || incident.website.userId !== session.userId) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    return NextResponse.json({ incident });
  } catch (err: any) {
    console.error("GET incident error:", err);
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

    const incident = await prisma.incident.findUnique({
      where: { id: params.id },
      include: { website: true },
    });

    if (!incident || incident.website.userId !== session.userId) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    const body = await req.json();
    const result = updateIncidentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const data = result.data;
    const now = new Date();

    const isResolving = data.status === "RESOLVED" && incident.status !== "RESOLVED";
    const durationSeconds = isResolving
      ? Math.max(1, Math.round((now.getTime() - new Date(incident.startedAt).getTime()) / 1000))
      : incident.durationSeconds;

    const updated = await prisma.incident.update({
      where: { id: params.id },
      data: {
        status: data.status,
        resolutionSummary: data.resolutionSummary,
        resolvedAt: isResolving ? now : incident.resolvedAt,
        durationSeconds,
        events: data.status
          ? {
              create: {
                status: data.status,
                message: `Incident status manually transitioned to ${data.status}. ${data.resolutionSummary || ""}`.trim(),
              },
            }
          : undefined,
      },
      include: {
        events: { orderBy: { timestamp: "desc" } },
      },
    });

    return NextResponse.json({ incident: updated });
  } catch (err: any) {
    console.error("PATCH incident error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
