import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { getErrorExplanation } from "@/lib/ai/intelligence";

const explainSchema = z.object({
  incidentId: z.string().optional(),
  websiteId: z.string().optional(),
  statusCode: z.number().nullable().optional(),
  errorType: z.string().nullable().optional(),
  errorMessage: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = explainSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { incidentId, websiteId } = result.data;
    let statusCode = result.data.statusCode;
    let errorType = result.data.errorType;
    let errorMessage = result.data.errorMessage;
    let websiteUrl = "";

    // If incidentId is supplied, lookup details and verify user ownership
    if (incidentId) {
      const incident = await prisma.incident.findUnique({
        where: { id: incidentId },
        include: { website: true },
      });

      if (!incident || incident.website.userId !== session.userId) {
        return NextResponse.json({ error: "Incident not found" }, { status: 404 });
      }

      websiteUrl = incident.website.url;
      errorType = incident.errorType || errorType;
      errorMessage = incident.failureReason || errorMessage;
    } else if (websiteId) {
      const website = await prisma.website.findUnique({
        where: { id: websiteId },
      });
      if (website && website.userId === session.userId) {
        websiteUrl = website.url;
      }
    }

    const explanation = await getErrorExplanation({
      incidentId,
      websiteId,
      statusCode,
      errorType,
      errorMessage,
      websiteUrl,
    });

    return NextResponse.json({ explanation });
  } catch (err: any) {
    console.error("AI Explain error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
