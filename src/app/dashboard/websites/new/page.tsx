"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Globe, Shield, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function NewWebsitePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    url: "",
    httpMethod: "GET",
    intervalMinutes: 5,
    timeoutMs: 10000,
    sslCheckEnabled: true,
    failureThreshold: 2,
    recoveryThreshold: 2,
    latencyThresholdMs: 2000,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/websites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create website");
      }

      router.push(`/dashboard/websites/${data.website.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/dashboard/websites"
        className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Websites
      </Link>

      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">Add a site</CardTitle>
                <CardDescription className="text-xs">
                  We&rsquo;ll check this URL on a schedule and let you know if it stops answering.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="e.g. Acme store, Client API"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://example.com"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                required
              />
              <p className="text-[11px] text-zinc-500 flex items-center gap-1">
                <Shield className="h-3 w-3 text-emerald-400" />
                Private addresses and cloud metadata endpoints are blocked before we fetch anything.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="interval">How often?</Label>
                <select
                  id="interval"
                  value={formData.intervalMinutes}
                  onChange={(e) =>
                    setFormData({ ...formData, intervalMinutes: Number(e.target.value) })
                  }
                  className="w-full h-10 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-clay-500/40"
                >
                  <option value={1}>Every minute</option>
                  <option value={5}>Every 5 minutes (good default)</option>
                  <option value={10}>Every 10 minutes</option>
                  <option value={30}>Every 30 minutes</option>
                  <option value={60}>Every hour</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="method">HTTP Method</Label>
                <select
                  id="method"
                  value={formData.httpMethod}
                  onChange={(e) =>
                    setFormData({ ...formData, httpMethod: e.target.value })
                  }
                  className="w-full h-10 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-clay-500/40"
                >
                  <option value="GET">GET</option>
                  <option value="HEAD">HEAD (headers only)</option>
                  <option value="POST">POST</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="timeout">Timeout (ms)</Label>
                <Input
                  id="timeout"
                  type="number"
                  min={1000}
                  max={30000}
                  step={1000}
                  value={formData.timeoutMs}
                  onChange={(e) =>
                    setFormData({ ...formData, timeoutMs: Number(e.target.value) })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="failureThreshold">Failures before alerting</Label>
                <Input
                  id="failureThreshold"
                  type="number"
                  min={1}
                  max={10}
                  value={formData.failureThreshold}
                  onChange={(e) =>
                    setFormData({ ...formData, failureThreshold: Number(e.target.value) })
                  }
                />
                <p className="text-[11px] text-zinc-500">
                  How many failed checks in a row before we call it an incident.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
              <div>
                <span className="text-sm font-medium text-zinc-200">Watch SSL certificate</span>
                <p className="text-xs text-zinc-500">
                  We&rsquo;ll warn you 30, 14, 7 and 3 days before the certificate expires.
                </p>
              </div>
              <Switch
                checked={formData.sslCheckEnabled}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, sslCheckEnabled: checked })
                }
              />
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-3 border-t border-zinc-800/80 p-6">
            <Link href="/dashboard/websites">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={loading}
              className="bg-clay-500 hover:bg-clay-400 text-zinc-950 font-semibold"
            >
              {loading ? "Checking the URL..." : "Start checking"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
