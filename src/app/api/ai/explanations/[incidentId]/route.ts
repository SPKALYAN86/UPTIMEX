import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { incidentId: string } }
) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const incident = await prisma.incident.findUnique({
      where: { id: params.incidentId },
      include: {
        website: true,
        aiExplanations: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!incident || incident.website.userId !== session.userId) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    const explanation = incident.aiExplanations[0] || null;

    return NextResponse.json({ explanation });
  } catch (err: any) {
    console.error("GET explanation error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
