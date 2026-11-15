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
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">Account Settings</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Manage your personal profile, credentials, and subscription allowances.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Profile Card */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <User className="h-4 w-4 text-emerald-400" />
              User Profile
            </CardTitle>
            <CardDescription className="text-xs">
              Basic identification and authentication details.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Full Name</span>
              <span className="font-semibold text-zinc-200">{user.name || "Developer"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Email Address</span>
              <span className="font-mono text-zinc-200">{user.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">System Role</span>
              <Badge variant="outline">{user.role}</Badge>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Member Since</span>
              <span className="font-mono text-zinc-400">{new Date(user.createdAt).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Plan Card */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-emerald-400" />
              Monitoring Subscription Plan
            </CardTitle>
            <CardDescription className="text-xs">
              Current quotas, intervals, and website limits.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Current Plan</span>
              <Badge variant="success" className="text-xs font-bold">
                {subscription.plan} TIER
              </Badge>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Monitored Websites Allocation</span>
              <span className="font-mono text-zinc-200">
                {user._count.websites} of {subscription.maxWebsites} sites used
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800/60">
              <span className="text-zinc-400">Minimum Monitoring Interval</span>
              <span className="font-mono text-zinc-200">
                Every {subscription.minIntervalMinutes} minutes
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-zinc-400">Plan Status</span>
              <span className="text-emerald-400 font-semibold">{subscription.status}</span>
            </div>
          </CardContent>
        </Card>

        {/* Security & Token Storage */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald-400" />
              Security Architecture
            </CardTitle>
            <CardDescription className="text-xs">
              Encrypted secrets and credentials protection.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-zinc-400 leading-relaxed">
            <p>
              &bull; <b>Bot Tokens at Rest:</b> Encrypted with authenticated AES-256-GCM cipher before writing to the database.
            </p>
            <p>
              &bull; <b>SSRF & DNS Guard:</b> All health check targets pass through strict IP validation blocking loopback (127.0.0.1), private ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), and cloud metadata endpoints (169.254.169.254).
            </p>
            <p>
              &bull; <b>Session Management:</b> Secure HTTP-only cookies with cryptographic signing.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
