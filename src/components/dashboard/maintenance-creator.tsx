"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Plus, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

interface MaintenanceCreatorProps {
  websites: Array<{ id: string; name: string }>;
}

export function MaintenanceCreator({ websites }: MaintenanceCreatorProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [websiteId, setWebsiteId] = useState(websites[0]?.id || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [suppressAlerts, setSuppressAlerts] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!websiteId) {
      setError("Please select a website");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          websiteId,
          title,
          description,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(endsAt).toISOString(),
          suppressAlerts,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to schedule maintenance");
      }

      setTitle("");
      setDescription("");
      setStartsAt("");
      setEndsAt("");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-zinc-900/60 border-zinc-800/80">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Plus className="h-4 w-4 text-emerald-400" />
            Schedule Window
          </CardTitle>
          <CardDescription className="text-xs">
            Silence alerts and prevent false downtime reporting during upgrades.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="maintSite" className="text-xs">Target Website</Label>
            <select
              id="maintSite"
              value={websiteId}
              onChange={(e) => setWebsiteId(e.target.value)}
              className="w-full h-10 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              required
            >
              {websites.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="maintTitle" className="text-xs">Maintenance Title</Label>
            <Input
              id="maintTitle"
              placeholder="e.g. Database Migration v2.4"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="maintDesc" className="text-xs">Description (Optional)</Label>
            <Input
              id="maintDesc"
              placeholder="Scheduled server patching and failover test"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="startsAt" className="text-xs">Start Time</Label>
              <Input
                id="startsAt"
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="endsAt" className="text-xs">End Time</Label>
              <Input
                id="endsAt"
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
            <div>
              <span className="text-xs font-medium text-zinc-200">Suppress Telegram Alerts</span>
              <p className="text-[11px] text-zinc-500">Mute downtime pings during window</p>
            </div>
            <Switch checked={suppressAlerts} onCheckedChange={setSuppressAlerts} />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs"
          >
            {loading ? "Scheduling..." : "Schedule Maintenance"}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
