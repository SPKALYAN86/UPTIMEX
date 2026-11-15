"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play, Pause, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WebsiteActionsProps {
  websiteId: string;
  isPaused: boolean;
}

export function WebsiteActions({ websiteId, isPaused }: WebsiteActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const togglePause = async () => {
    setLoading(true);
    try {
      await fetch(`/api/websites/${websiteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPaused: !isPaused }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const deleteWebsite = async () => {
    if (!confirm("Are you sure you want to delete this website and all associated monitoring logs?")) {
      return;
    }
    setLoading(true);
    try {
      await fetch(`/api/websites/${websiteId}`, {
        method: "DELETE",
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-1.5">
      <Link href={`/dashboard/websites/${websiteId}`}>
        <Button variant="ghost" size="sm" className="h-8 text-xs text-zinc-300 hover:text-emerald-400">
          Details
        </Button>
      </Link>
      <Button
        variant="ghost"
        size="icon"
        onClick={togglePause}
        disabled={loading}
        title={isPaused ? "Resume Monitoring" : "Pause Monitoring"}
        className="h-8 w-8 text-zinc-400 hover:text-zinc-200"
      >
        {isPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5" />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={deleteWebsite}
        disabled={loading}
        title="Delete Website"
        className="h-8 w-8 text-zinc-400 hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
