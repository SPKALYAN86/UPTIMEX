import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const createMaintenanceSchema = z.object({
  websiteId: z.string().min(1, "Website is required"),
  title: z.string().min(2, "Title is required").max(100),
  description: z.string().max(500).optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  suppressAlerts: z.boolean().default(true),
});

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const windows = await prisma.maintenanceWindow.findMany({
      where: { userId: session.userId },
      include: {
        website: {
          select: { id: true, name: true, url: true, currentStatus: true },
        },
      },
      orderBy: { startsAt: "desc" },
    });

    return NextResponse.json({ windows });
  } catch (err: any) {
    console.error("GET maintenance error:", err);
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
    const result = createMaintenanceSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const data = result.data;
    const startsAt = new Date(data.startsAt);
    const endsAt = new Date(data.endsAt);

    if (endsAt <= startsAt) {
      return NextResponse.json(
        { error: "End time must be after start time" },
        { status: 400 }
      );
    }

    // Verify ownership of website
    const website = await prisma.website.findUnique({
      where: { id: data.websiteId },
    });

    if (!website || website.userId !== session.userId) {
      return NextResponse.json({ error: "Website not found" }, { status: 404 });
    }

    const window = await prisma.maintenanceWindow.create({
      data: {
        userId: session.userId,
        websiteId: data.websiteId,
        title: data.title,
        description: data.description,
        startsAt,
        endsAt,
        suppressAlerts: data.suppressAlerts,
      },
      include: { website: true },
    });

    return NextResponse.json({ window }, { status: 201 });
  } catch (err: any) {
    console.error("POST maintenance error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
