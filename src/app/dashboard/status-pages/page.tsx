import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { Share2, Plus, ExternalLink, Globe, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusPageCreator } from "@/components/dashboard/status-page-creator";

export const revalidate = 0;

export default async function StatusPagesDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [statusPages, userWebsites] = await Promise.all([
    prisma.statusPage.findMany({
      where: { userId: user.userId },
      include: {
        websites: {
          include: {
            website: { select: { id: true, name: true, currentStatus: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.website.findMany({
      where: { userId: user.userId },
      select: { id: true, name: true, url: true },
    }),
  ]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-100">Status pages</h2>
        <p className="text-sm text-zinc-400 mt-1">
          A simple public page showing which of your services are up, plus what happened recently.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Creator Form */}
        <div className="lg:col-span-1">
          <StatusPageCreator websites={userWebsites} />
        </div>

        {/* Existing Status Pages List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-base font-semibold text-zinc-200">Your pages</h3>
          {statusPages.length === 0 ? (
            <Card className="bg-zinc-900/60 border-zinc-800/80">
              <CardContent className="p-12 text-center">
                <Share2 className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-zinc-200">No status pages yet</h4>
                <p className="text-xs text-zinc-400 mt-1">
                  Make one with the form on the left. You can pick which sites appear on it.
                </p>
              </CardContent>
            </Card>
          ) : (
            statusPages.map((page) => (
              <Card key={page.id} className="bg-zinc-900/60 border-zinc-800/80">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <div>
                    <CardTitle className="font-display text-lg font-medium text-zinc-100">{page.title}</CardTitle>
                    <CardDescription className="mt-0.5 font-mono text-xs text-clay-300">
                      /status/{page.slug}
                    </CardDescription>
                  </div>
                  <Link href={`/status/${page.slug}`} target="_blank">
                    <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs border-zinc-700/60">
                      Open page
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="text-xs space-y-3">
                  {page.description && (
                    <p className="text-zinc-400">{page.description}</p>
                  )}
                  <div className="pt-2 border-t border-zinc-800/60">
                    <span className="text-[11px] font-mono uppercase text-zinc-500 block mb-2">
                      Sites on this page ({page.websites.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {page.websites.map((w) => (
                        <span
                          key={w.id}
                          className="px-2.5 py-1 rounded-md bg-zinc-950/70 border border-zinc-800 text-[11px] text-zinc-300 flex items-center gap-1.5"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              w.website.currentStatus === "OPERATIONAL"
                                ? "bg-emerald-400"
                                : "bg-red-400"
                            }`}
                          />
                          {w.website.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
