import { notFound, redirect } from "next/navigation";
import { getCurrentUser, verifyWebsiteOwnership } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { AnalyticsService } from "@/services/analytics/analytics.service";
import { WebsiteDetailView } from "@/components/dashboard/website-detail-view";

export const revalidate = 0;

export default async function WebsiteDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const website = await verifyWebsiteOwnership(params.id, user.userId);
  if (!website) notFound();

  const [analytics, recentChecks, incidents] = await Promise.all([
    AnalyticsService.getWebsiteAnalytics(website.id, "24h"),
    prisma.healthCheck.findMany({
      where: { websiteId: website.id },
      orderBy: { checkedAt: "desc" },
      take: 25,
    }),
    prisma.incident.findMany({
      where: { websiteId: website.id },
      orderBy: { startedAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <WebsiteDetailView
      website={website}
      analytics={analytics}
      recentChecks={recentChecks}
      incidents={incidents}
    />
  );
}
