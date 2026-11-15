import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const createStatusPageSchema = z.object({
  title: z.string().min(2).max(100),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, "Slug must only contain lowercase letters, numbers, and hyphens"),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(true),
  showUptime: z.boolean().default(true),
  showLatency: z.boolean().default(true),
  websiteIds: z.array(z.string()).min(1, "Select at least one website to display"),
});

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const statusPages = await prisma.statusPage.findMany({
      where: { userId: session.userId },
      include: {
        websites: {
          include: {
            website: {
              select: { id: true, name: true, url: true, currentStatus: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ statusPages });
  } catch (err: any) {
    console.error("GET status-pages error:", err);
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
    const result = createStatusPageSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten() },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check slug uniqueness
    const existing = await prisma.statusPage.findUnique({
      where: { slug: data.slug.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A status page with this slug already exists. Please choose another slug." },
        { status: 409 }
      );
    }

    // Verify user owns the websites
    const userWebsites = await prisma.website.findMany({
      where: {
        id: { in: data.websiteIds },
        userId: session.userId,
      },
      select: { id: true },
    });

    const validIds = userWebsites.map((w) => w.id);

    const statusPage = await prisma.statusPage.create({
      data: {
        userId: session.userId,
        title: data.title,
        slug: data.slug.toLowerCase(),
        description: data.description,
        isPublic: data.isPublic,
        showUptime: data.showUptime,
        showLatency: data.showLatency,
        websites: {
          create: validIds.map((websiteId, index) => ({
            websiteId,
            displayOrder: index,
          })),
        },
      },
      include: {
        websites: {
          include: { website: true },
        },
      },
    });

    return NextResponse.json({ statusPage }, { status: 201 });
  } catch (err: any) {
    console.error("POST status-page error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
