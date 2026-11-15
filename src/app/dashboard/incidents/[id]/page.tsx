import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { IncidentDetailView } from "@/components/dashboard/incident-detail-view";

export const revalidate = 0;

export default async function IncidentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const incident = await prisma.incident.findUnique({
    where: { id: params.id },
    include: {
      website: true,
      events: { orderBy: { timestamp: "asc" } },
      aiExplanations: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!incident || incident.website.userId !== user.userId) {
    notFound();
  }

  const initialExplanation = incident.aiExplanations[0] || null;

  return (
    <IncidentDetailView
      incident={incident}
      initialExplanation={initialExplanation}
    />
  );
}
