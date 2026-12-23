import { getCurrentUser } from "@/lib/auth/session";
import { AIWorkbench } from "@/components/dashboard/ai-workbench";

export const revalidate = 0;

export default async function AIDashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-tight text-zinc-100">Error notes</h2>
        <p className="text-sm text-zinc-400 mt-1">
          Paste an error and get a short, readable explanation. This is separate from monitoring — checks and uptime stats never depend on it.
        </p>
      </div>

      <AIWorkbench />
    </div>
  );
}
