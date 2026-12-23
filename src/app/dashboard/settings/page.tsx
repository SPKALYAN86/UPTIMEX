import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { User, Shield, CreditCard, Key, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const revalidate = 0;

export default async function SettingsPage() {
  const session = await getCurrentUser();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      subscriptions: true,
      _count: { select: { websites: true } },
    },
  });

  if (!user) return null;

  const subscription = user.subscriptions[0] || {
    plan: "FREE",
    maxWebsites: 5,
    minIntervalMinutes: 5,
    status: "ACTIVE",
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-100">Settings</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Your details, current plan and how secrets are stored.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Profile Card */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <User className="h-4 w-4 text-clay-300" />
              Profile
            </CardTitle>
            <CardDescription className="text-xs">
              Basic details tied to your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Name</span>
              <span className="font-semibold text-zinc-200">{user.name || "Developer"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Email</span>
              <span className="font-mono text-zinc-200">{user.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Role</span>
              <Badge variant="outline">{user.role}</Badge>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Joined</span>
              <span className="font-mono text-zinc-400">{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Plan Card */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-clay-300" />
              Plan
            </CardTitle>
            <CardDescription className="text-xs">
              What your current plan allows.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Plan</span>
              <Badge variant="success" className="text-xs font-bold">
                {subscription.plan}
              </Badge>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Sites in use</span>
              <span className="font-mono text-zinc-200">
                {user._count.websites} of {subscription.maxWebsites} sites used
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Fastest check interval</span>
              <span className="font-mono text-zinc-200">
                Every {subscription.minIntervalMinutes} minutes
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Status</span>
              <span className="text-emerald-400 font-semibold">{subscription.status}</span>
            </div>
          </CardContent>
        </Card>

        {/* Security & Token Storage */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Shield className="h-4 w-4 text-clay-300" />
              How we store things
            </CardTitle>
            <CardDescription className="text-xs">
              The boring security details, briefly.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-zinc-400 leading-relaxed">
            <p>
              &bull; <b>Bot tokens:</b> Encrypted with AES-256-GCM before they&rsquo;re written to the database.
            </p>
            <p>
              &bull; <b>Outbound requests:</b> Every target is checked, blocking loopback, private network ranges and cloud metadata endpoints.
            </p>
            <p>
              &bull; <b>Sessions:</b> Signed, HTTP-only cookies.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
