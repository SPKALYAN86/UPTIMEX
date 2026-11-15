import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, verifyWebsiteOwnership } from "@/lib/auth/session";
import { performHealthCheck } from "@/services/monitoring/engine";
import { IncidentService } from "@/services/incidents/incident.service";

export async function POST(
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

    const checkResult = await performHealthCheck({
      url: website.url,
      httpMethod: website.httpMethod,
      timeoutMs: website.timeoutMs,
      expectedStatusCodes: website.expectedStatusCodes,
      requestHeaders: website.configuration?.requestHeaders as Record<string, string> | null,
      requestBody: website.configuration?.requestBody,
    });

    await IncidentService.handleCheckResult({
      websiteId: website.id,
      result: checkResult,
    });

    return NextResponse.json({ result: checkResult });
  } catch (err: any) {
    console.error("Manual check error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
