"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Clock,
  ShieldAlert,
  Server,
  RefreshCw,
  HelpCircle,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/utils";

interface IncidentDetailViewProps {
  incident: any;
  initialExplanation?: any;
}

export function IncidentDetailView({
  incident,
  initialExplanation,
}: IncidentDetailViewProps) {
  const router = useRouter();
  const [explanation, setExplanation] = useState(initialExplanation);
  const [explaining, setExplaining] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleExplainError = async () => {
    setExplaining(true);
    try {
      const res = await fetch("/api/ai/explain-error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incidentId: incident.id,
          errorType: incident.errorType,
          errorMessage: incident.failureReason,
        }),
      });
      const data = await res.json();
      if (data.explanation) {
        setExplanation(data.explanation);
      }
    } finally {
      setExplaining(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    setUpdatingStatus(true);
    try {
      await fetch(`/api/incidents/${incident.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      router.refresh();
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/incidents"
          className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Incidents
        </Link>

        {/* Status transition buttons */}
        <div className="flex items-center gap-2">
          {incident.status !== "RESOLVED" && (
            <>
              {incident.status === "INVESTIGATING" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpdateStatus("IDENTIFIED")}
                  disabled={updatingStatus}
                  className="text-xs"
                >
                  Mark as Identified
                </Button>
              )}
              {incident.status === "IDENTIFIED" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUpdateStatus("MONITORING")}
                  disabled={updatingStatus}
                  className="text-xs"
                >
                  Mark as Monitoring
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => handleUpdateStatus("RESOLVED")}
                disabled={updatingStatus}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs"
              >
                Mark as Resolved
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Incident Header Card */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                incident.status === "RESOLVED"
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse"
              }`}
            >
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-zinc-100">{incident.website.name} Outage</h2>
                {incident.status === "INVESTIGATING" && (
                  <Badge variant="destructive">Investigating</Badge>
                )}
                {incident.status === "IDENTIFIED" && (
                  <Badge variant="warning">Identified</Badge>
                )}
                {incident.status === "MONITORING" && (
                  <Badge variant="info">Monitoring</Badge>
                )}
                {incident.status === "RESOLVED" && (
                  <Badge variant="success">Resolved</Badge>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-1 font-mono">{incident.failureReason}</p>
            </div>
          </div>

          <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-zinc-800 pt-4 md:pt-0 md:pl-6">
            <div>
              <span className="text-[11px] font-mono uppercase text-zinc-500 block">Downtime</span>
              <span className="text-lg font-bold font-mono text-zinc-100">
                {incident.durationSeconds ? formatDuration(incident.durationSeconds) : "Ongoing"}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase text-zinc-500 block">Failed Checks</span>
              <span className="text-lg font-bold font-mono text-red-400">
                {incident.failedChecksCount}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Intelligence Card ("Explain This Error") */}
      <Card className="bg-zinc-900/60 border-zinc-800/80 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-emerald-500/10 via-teal-500/5 to-transparent blur-3xl pointer-events-none" />

        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">UptimeX Intelligence</CardTitle>
              <CardDescription className="text-xs text-zinc-400">
                AI systems diagnostic & root-cause analysis (Safe, cached, non-blocking)
              </CardDescription>
            </div>
          </div>

          <Button
            size="sm"
            onClick={handleExplainError}
            disabled={explaining}
            className="gap-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs shadow-md shadow-emerald-500/10"
          >
            <Sparkles className={`h-3.5 w-3.5 ${explaining ? "animate-spin" : ""}`} />
            {explaining ? "Analyzing Telemetry..." : "Explain This Error"}
          </Button>
        </CardHeader>

        <CardContent>
          {!explanation ? (
            <div className="p-8 text-center border border-dashed border-zinc-800 rounded-xl bg-zinc-950/30">
              <Server className="h-8 w-8 text-zinc-600 mx-auto mb-2" />
              <p className="text-xs text-zinc-400 max-w-md mx-auto">
                Click <b>Explain This Error</b> to translate raw network codes and HTTP errors into human-readable diagnostics with possible root causes and troubleshooting steps.
              </p>
            </div>
          ) : (
            <div className="space-y-6 pt-2">
              {/* Executive Summary & Severity */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-zinc-950/70 border border-zinc-800">
                <div>
                  <span className="text-[11px] font-mono text-zinc-500 uppercase block">Technical Error</span>
                  <span className="text-sm font-semibold text-zinc-200">{explanation.technicalError}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[11px] font-mono text-zinc-500 uppercase block">Severity</span>
                    <span
                      className={`text-xs font-bold font-mono ${
                        explanation.severityAssessment === "CRITICAL"
                          ? "text-red-400"
                          : explanation.severityAssessment === "HIGH"
                          ? "text-amber-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {explanation.severityAssessment}
                    </span>
                  </div>
                  {explanation.isFallback && (
                    <Badge variant="outline" className="text-[10px] text-zinc-400 border-zinc-700">
                      Deterministic Engine
                    </Badge>
                  )}
                </div>
              </div>

              {/* Human Explanation */}
              <div>
                <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider font-mono mb-2">
                  What Happened
                </h4>
                <p className="text-sm text-zinc-300 leading-relaxed bg-zinc-950/40 p-4 rounded-xl border border-zinc-800/60">
                  {explanation.humanExplanation}
                </p>
              </div>

              {/* Possible Causes & Troubleshooting Steps Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Possible Causes */}
                <div className="rounded-xl bg-zinc-950/40 border border-zinc-800/60 p-4">
                  <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Possible Causes
                  </h4>
                  <ul className="space-y-2 text-xs text-zinc-300">
                    {explanation.possibleCauses?.map((cause: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-400 font-mono mt-0.5">•</span>
                        <span>{cause}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Troubleshooting Steps */}
                <div className="rounded-xl bg-zinc-950/40 border border-zinc-800/60 p-4">
                  <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider font-mono mb-3 flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Suggested Troubleshooting Steps
                  </h4>
                  <ul className="space-y-2 text-xs text-zinc-300">
                    {explanation.troubleshootingSteps?.map((step: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-emerald-400 font-mono mt-0.5">{i + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Incident Event Timeline */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Incident Lifecycle & Timeline</CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            Audit log of state transitions and recovery verifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {incident.events?.map((ev: any, index: number) => (
              <div key={ev.id} className="flex items-start gap-4 text-xs">
                <div className="mt-0.5 w-3 h-3 rounded-full bg-emerald-400/30 border border-emerald-400 shrink-0" />
                <div className="flex-1 pb-4 border-b border-zinc-800/60 last:border-0">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-zinc-200">{ev.status}</span>
                    <span className="font-mono text-zinc-500 text-[11px]">
                      {new Date(ev.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-zinc-400 mt-1">{ev.message}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
