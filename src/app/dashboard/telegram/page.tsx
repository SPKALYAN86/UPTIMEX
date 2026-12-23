import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { TelegramManager } from "@/components/dashboard/telegram-manager";

export const revalidate = 0;

export default async function TelegramDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [integration, preferences] = await Promise.all([
    prisma.telegramIntegration.findUnique({
      where: { userId: user.userId },
    }),
    prisma.notificationPreference.findUnique({
      where: { userId: user.userId },
    }),
  ]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-100">Telegram alerts</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Downtime, recovery and SSL reminders, sent straight to your chat.
        </p>
      </div>

      <TelegramManager
        initialIntegration={integration}
        initialPreferences={preferences}
      />
    </div>
  );
}
