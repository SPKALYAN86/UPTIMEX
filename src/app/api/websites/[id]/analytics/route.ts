import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, verifyWebsiteOwnership } from "@/lib/auth/session";
import { AnalyticsService } from "@/services/analytics/analytics.service";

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
    const period = (url.searchParams.get("period") || "24h") as "24h" | "7d" | "30d" | "custom";
    const startParam = url.searchParams.get("start");
    const endParam = url.searchParams.get("end");

    const customStart = startParam ? new Date(startParam) : undefined;
    const customEnd = endParam ? new Date(endParam) : undefined;

    const analytics = await AnalyticsService.getWebsiteAnalytics(
      website.id,
      period,
      customStart,
      customEnd
    );

    return NextResponse.json({ analytics });
  } catch (err: any) {
    console.error("GET analytics error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
