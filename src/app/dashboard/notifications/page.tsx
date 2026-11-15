import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Bell, Send, CheckCircle2, XCircle, ArrowUpRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const revalidate = 0;

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const logs = await prisma.notificationLog.findMany({
    where: { userId: user.userId },
    include: {
      website: { select: { name: true, url: true } },
    },
    orderBy: { sentAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-100">Notification History</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Audit log of all alerts dispatched via Telegram and other configured channels.
          </p>
        </div>
        <Link href="/dashboard/telegram">
          <Button variant="outline" size="sm" className="gap-1.5 text-xs">
            Configure Telegram Bot
            <ArrowUpRight className="h-3 w-3" />
          </Button>
        </Link>
      </div>

      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardContent className="p-0">
          {logs.length === 0 ? (
            <div className="p-16 text-center">
              <Bell className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-zinc-200">No notifications sent yet</h3>
              <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
                When websites trigger downtime alerts, recovery notices, or SSL reminders, delivery records appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-950/40 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800/80">
                  <tr>
                    <th className="py-3.5 px-6">Timestamp</th>
                    <th className="py-3.5 px-4">Event Type</th>
                    <th className="py-3.5 px-4">Website</th>
                    <th className="py-3.5 px-4">Channel</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6">Subject / Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 font-mono text-xs">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-800/20 transition-colors">
                      <td className="py-4 px-6 text-zinc-400">
                        {new Date(log.sentAt).toLocaleString()}
                      </td>
                      <td className="py-4 px-4 font-sans">
                        <Badge
                          variant={
                            log.eventType === "DOWNTIME"
                              ? "destructive"
                              : log.eventType === "RECOVERY"
                              ? "success"
                              : "warning"
                          }
                        >
                          {log.eventType}
                        </Badge>
                      </td>
                      <td className="py-4 px-4 font-sans font-medium text-zinc-200">
                        {log.website?.name || "System"}
                      </td>
                      <td className="py-4 px-4 font-sans text-zinc-300">
                        {log.channel}
                      </td>
                      <td className="py-4 px-4 font-sans">
                        {log.status === "SENT" ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Delivered
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-red-400">
                            <XCircle className="h-3.5 w-3.5" />
                            Failed
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 font-sans text-zinc-300 max-w-sm truncate">
                        {log.title}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
