import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { ShieldCheck, ShieldAlert, RefreshCw, ExternalLink, AlertTriangle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SslRefreshButton } from "@/components/dashboard/ssl-refresh-button";

export const revalidate = 0;

export default async function SslMonitoringPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const certificates = await prisma.sslCertificate.findMany({
    where: { website: { userId: user.userId } },
    include: {
      website: { select: { id: true, name: true, url: true, currentStatus: true } },
    },
    orderBy: { daysRemaining: "asc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">SSL Certificate Monitoring</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Automated TLS handshake verification, days-to-expiration tracking, and proactive renewal alerts.
        </p>
      </div>

      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardContent className="p-0">
          {certificates.length === 0 ? (
            <div className="p-16 text-center">
              <ShieldCheck className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
              <h3 className="text-base font-semibold text-zinc-200">No SSL certificates monitored</h3>
              <p className="text-sm text-zinc-400 mt-1 mb-6 max-w-md mx-auto">
                Add an HTTPS website to your dashboard to automatically inspect and monitor certificate expiration.
              </p>
              <Link href="/dashboard/websites/new">
                <Button className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold">
                  Add HTTPS Website
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-950/40 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800/80">
                  <tr>
                    <th className="py-3.5 px-6">Domain / Website</th>
                    <th className="py-3.5 px-4">Validity Status</th>
                    <th className="py-3.5 px-4">Issuer (CA)</th>
                    <th className="py-3.5 px-4">Days Remaining</th>
                    <th className="py-3.5 px-4">Expires On</th>
                    <th className="py-3.5 px-4">Alert Milestones</th>
                    <th className="py-3.5 px-6 text-right">Refresh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 font-mono text-xs">
                  {certificates.map((cert) => {
                    const days = cert.daysRemaining ?? 0;
                    return (
                      <tr key={cert.id} className="hover:bg-zinc-800/20 transition-colors">
                        <td className="py-4 px-6 font-sans">
                          <Link href={`/dashboard/websites/${cert.website.id}`} className="group block">
                            <span className="font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">
                              {cert.website.name}
                            </span>
                            <span className="block text-xs text-zinc-500 font-mono truncate max-w-xs mt-0.5">
                              {cert.website.url}
                            </span>
                          </Link>
                        </td>
                        <td className="py-4 px-4 font-sans">
                          {cert.isValid ? (
                            <Badge variant="success">Valid & Trusted</Badge>
                          ) : (
                            <Badge variant="destructive">Untrusted / Expired</Badge>
                          )}
                        </td>
                        <td className="py-4 px-4 text-zinc-300 font-sans truncate max-w-xs">
                          {cert.issuer || "Unknown CA"}
                        </td>
                        <td className="py-4 px-4 font-bold">
                          <span
                            className={
                              days < 7
                                ? "text-red-400"
                                : days < 30
                                ? "text-amber-400"
                                : "text-emerald-400"
                            }
                          >
                            {days} days
                          </span>
                        </td>
                        <td className="py-4 px-4 text-zinc-400">
                          {cert.validTo ? new Date(cert.validTo).toLocaleDateString() : "N/A"}
                        </td>
                        <td className="py-4 px-4 font-sans">
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className={`px-1.5 py-0.5 rounded ${cert.alertSent30 ? "bg-amber-500/20 text-amber-400" : "bg-zinc-800 text-zinc-500"}`}>
                              30d
                            </span>
                            <span className={`px-1.5 py-0.5 rounded ${cert.alertSent14 ? "bg-amber-500/20 text-amber-400" : "bg-zinc-800 text-zinc-500"}`}>
                              14d
                            </span>
                            <span className={`px-1.5 py-0.5 rounded ${cert.alertSent7 ? "bg-red-500/20 text-red-400" : "bg-zinc-800 text-zinc-500"}`}>
                              7d
                            </span>
                            <span className={`px-1.5 py-0.5 rounded ${cert.alertSent3 ? "bg-red-500/20 text-red-400" : "bg-zinc-800 text-zinc-500"}`}>
                              3d
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-right font-sans">
                          <SslRefreshButton websiteId={cert.website.id} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
