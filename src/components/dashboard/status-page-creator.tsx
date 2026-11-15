"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Share2, Plus, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

interface StatusPageCreatorProps {
  websites: Array<{ id: string; name: string; url: string }>;
}

export function StatusPageCreator({ websites }: StatusPageCreatorProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [selectedWebsites, setSelectedWebsites] = useState<string[]>(
    websites.map((w) => w.id)
  );

  const handleToggleWebsite = (id: string) => {
    if (selectedWebsites.includes(id)) {
      setSelectedWebsites(selectedWebsites.filter((wId) => wId !== id));
    } else {
      setSelectedWebsites([...selectedWebsites, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedWebsites.length === 0) {
      setError("Please select at least one website to display on the status page.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/status-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
          description,
          websiteIds: selectedWebsites,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create status page");
      }

      setTitle("");
      setSlug("");
      setDescription("");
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
            Create Status Page
          </CardTitle>
          <CardDescription className="text-xs">
            Generate a clean, publicly accessible reliability portal.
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
            <Label htmlFor="pageTitle" className="text-xs">Page Title</Label>
            <Input
              id="pageTitle"
              placeholder="e.g. Acme Cloud Status"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slug) {
                  setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""));
                }
              }}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pageSlug" className="text-xs">URL Slug</Label>
            <div className="flex items-center">
              <span className="h-10 px-3 flex items-center bg-zinc-950 border border-r-0 border-zinc-800 rounded-l-lg text-xs text-zinc-500 font-mono">
                /status/
              </span>
              <Input
                id="pageSlug"
                placeholder="acme-corp"
                className="rounded-l-none font-mono text-xs"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pageDesc" className="text-xs">Description (Optional)</Label>
            <Input
              id="pageDesc"
              placeholder="Real-time uptime and incident reporting for Acme APIs"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-zinc-800/60">
            <Label className="text-xs">Include Monitored Endpoints</Label>
            <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 rounded-lg bg-zinc-950/60 border border-zinc-800">
              {websites.map((w) => (
                <label
                  key={w.id}
                  className="flex items-center gap-2.5 p-1.5 rounded hover:bg-zinc-900/60 cursor-pointer text-xs text-zinc-300"
                >
                  <input
                    type="checkbox"
                    checked={selectedWebsites.includes(w.id)}
                    onChange={() => handleToggleWebsite(w.id)}
                    className="rounded border-zinc-700 bg-zinc-900 text-emerald-500 focus:ring-emerald-500"
                  />
                  <span className="font-medium text-zinc-200">{w.name}</span>
                </label>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs"
          >
            {loading ? "Publishing..." : "Publish Status Page"}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
