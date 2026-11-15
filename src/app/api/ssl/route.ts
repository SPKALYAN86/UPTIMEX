import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const certificates = await prisma.sslCertificate.findMany({
      where: {
        website: {
          userId: session.userId,
        },
      },
      include: {
        website: {
          select: {
            id: true,
            name: true,
            url: true,
            currentStatus: true,
          },
        },
      },
      orderBy: { daysRemaining: "asc" },
    });

    return NextResponse.json({ certificates });
  } catch (err: any) {
    console.error("GET ssl error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
