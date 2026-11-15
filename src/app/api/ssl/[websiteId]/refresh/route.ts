import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, verifyWebsiteOwnership } from "@/lib/auth/session";
import { SslService } from "@/services/ssl/ssl.service";
import { prisma } from "@/lib/db/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: { websiteId: string } }
) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const website = await verifyWebsiteOwnership(params.websiteId, session.userId);
    if (!website) {
      return NextResponse.json({ error: "Website not found" }, { status: 404 });
    }

    if (!website.url.startsWith("https://")) {
      return NextResponse.json(
        { error: "SSL monitoring is only supported for HTTPS websites" },
        { status: 400 }
      );
    }

    await SslService.checkAndUpdateWebsiteSsl(website.id);

    const updatedCert = await prisma.sslCertificate.findUnique({
      where: { websiteId: website.id },
    });

    return NextResponse.json({ certificate: updatedCert });
  } catch (err: any) {
    console.error("Refresh SSL error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
