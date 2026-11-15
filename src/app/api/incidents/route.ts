import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const websiteId = url.searchParams.get("websiteId");
    const limit = Math.min(100, Math.max(10, parseInt(url.searchParams.get("limit") || "50", 10)));
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
    const skip = (page - 1) * limit;

    const where: any = {
      website: {
        userId: session.userId,
      },
    };

    if (status && ["INVESTIGATING", "IDENTIFIED", "MONITORING", "RESOLVED"].includes(status)) {
      where.status = status;
    }

    if (websiteId) {
      where.websiteId = websiteId;
    }

    const [incidents, total] = await Promise.all([
      prisma.incident.findMany({
        where,
        include: {
          website: {
            select: { id: true, name: true, url: true, currentStatus: true },
          },
          events: {
            orderBy: { timestamp: "desc" },
            take: 3,
          },
        },
        orderBy: { startedAt: "desc" },
        take: limit,
        skip,
      }),
      prisma.incident.count({ where }),
    ]);

    return NextResponse.json({
      incidents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: any) {
    console.error("GET incidents error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
