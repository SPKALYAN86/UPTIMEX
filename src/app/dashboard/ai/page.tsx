import { getCurrentUser } from "@/lib/auth/session";
import { AIWorkbench } from "@/components/dashboard/ai-workbench";

export const revalidate = 0;

export default async function AIDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-100">UptimeX Intelligence</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Root-cause explanation engine translating technical errors into clear diagnostic guidance.
        </p>
      </div>

      <AIWorkbench />
    </div>
  );
}
