import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, verifyWebsiteOwnership } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET(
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

    const url = new URL(req.url);
    const limit = Math.min(100, Math.max(10, parseInt(url.searchParams.get("limit") || "50", 10)));
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
    const skip = (page - 1) * limit;

    const [checks, total] = await Promise.all([
      prisma.healthCheck.findMany({
        where: { websiteId: website.id },
        orderBy: { checkedAt: "desc" },
        take: limit,
        skip,
      }),
      prisma.healthCheck.count({
        where: { websiteId: website.id },
      }),
    ]);

    return NextResponse.json({
      checks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: any) {
    console.error("GET checks error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
