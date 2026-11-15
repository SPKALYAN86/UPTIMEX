import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Clock, Plus, Trash2, Calendar, ShieldOff } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MaintenanceCreator } from "@/components/dashboard/maintenance-creator";
import { MaintenanceDeleteButton } from "@/components/dashboard/maintenance-delete-button";

export const revalidate = 0;

export default async function MaintenancePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [windows, websites] = await Promise.all([
    prisma.maintenanceWindow.findMany({
      where: { userId: user.userId },
      include: {
        website: { select: { id: true, name: true, url: true } },
      },
      orderBy: { startsAt: "desc" },
    }),
    prisma.website.findMany({
      where: { userId: user.userId },
      select: { id: true, name: true },
    }),
  ]);

  const now = new Date();

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">Maintenance Windows</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Schedule planned downtime to suppress false-alarm Telegram alerts and mark endpoints in maintenance mode.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <MaintenanceCreator websites={websites} />
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-base font-semibold text-zinc-200">Scheduled Windows</h3>
          {windows.length === 0 ? (
            <Card className="bg-zinc-900/60 border-zinc-800/80">
              <CardContent className="p-12 text-center">
                <Clock className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-zinc-200">No maintenance scheduled</h4>
                <p className="text-xs text-zinc-400 mt-1">
                  Schedule windows ahead of migrations or deployments to prevent unnecessary downtime alerts.
                </p>
              </CardContent>
            </Card>
          ) : (
            windows.map((win) => {
              const isOngoing = win.startsAt <= now && win.endsAt >= now;
              const isPast = win.endsAt < now;

              return (
                <Card key={win.id} className="bg-zinc-900/60 border-zinc-800/80">
                  <CardHeader className="flex flex-row items-start justify-between pb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-semibold text-zinc-100">{win.title}</CardTitle>
                        {isOngoing && <Badge variant="info">Currently In Progress</Badge>}
                        {isPast && <Badge variant="outline">Completed</Badge>}
                        {!isOngoing && !isPast && <Badge variant="warning">Upcoming</Badge>}
                      </div>
                      <CardDescription className="text-xs text-zinc-400 mt-1">
                        Endpoint: <span className="font-semibold text-zinc-200">{win.website.name}</span>
                      </CardDescription>
                    </div>
                    <MaintenanceDeleteButton windowId={win.id} />
                  </CardHeader>
                  <CardContent className="text-xs space-y-2">
                    {win.description && <p className="text-zinc-300">{win.description}</p>}
                    <div className="flex flex-wrap items-center gap-4 text-zinc-400 font-mono text-[11px] pt-2 border-t border-zinc-800/60">
                      <span>Starts: {new Date(win.startsAt).toLocaleString()}</span>
                      <span>&bull;</span>
                      <span>Ends: {new Date(win.endsAt).toLocaleString()}</span>
                      {win.suppressAlerts && (
                        <>
                          <span>&bull;</span>
                          <span className="text-emerald-400 flex items-center gap-1">
                            <ShieldOff className="h-3 w-3" /> Alerts Suppressed
                          </span>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
