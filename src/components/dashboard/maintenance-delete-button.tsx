"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MaintenanceDeleteButton({ windowId }: { windowId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to cancel this maintenance window?")) {
      return;
    }
    setLoading(true);
    try {
      await fetch(`/api/maintenance/${windowId}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleDelete}
      disabled={loading}
      className="h-8 w-8 text-zinc-500 hover:text-red-400"
    >
      <Trash2 className="h-3.5 w-3.5" />
    </Button>
  );
}
