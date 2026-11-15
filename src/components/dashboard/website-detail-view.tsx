"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Globe,
  ArrowLeft,
  Play,
  Pause,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Activity,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatMs, formatUptime } from "@/lib/utils";
import { DashboardCharts } from "@/components/dashboard/dashboard-charts";

interface WebsiteDetailViewProps {
  website: any;
  analytics: any;
  recentChecks: any[];
  incidents: any[];
}

export function WebsiteDetailView({
  website,
  analytics,
  recentChecks: initialChecks,
  incidents,
}: WebsiteDetailViewProps) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [activeTab, setActiveTab] = useState<"24h" | "7d" | "30d">("24h");
  const [checks, setChecks] = useState(initialChecks);

  const handleManualCheck = async () => {
    setChecking(true);
    try {
      const res = await fetch(`/api/websites/${website.id}/check`, {
        method: "POST",
      });
      const data = await res.json();
      router.refresh();
    } finally {
      setChecking(false);
    }
  };

  const handleTogglePause = async () => {
    setPausing(true);
    try {
      await fetch(`/api/websites/${website.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPaused: !website.isPaused }),
      });
      router.refresh();
    } finally {
      setPausing(false);
    }
  };

  const chartPoints = (analytics?.timeSeries || []).map((pt: any) => ({
    time: new Date(pt.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    [website.name]: pt.responseTimeMs,
  }));

  const healthScore = analytics?.healthScore;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/websites"
          className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Websites
        </Link>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleManualCheck}
            disabled={checking}
            className="gap-2 text-xs border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:text-white"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? "animate-spin text-emerald-400" : ""}`} />
            {checking ? "Testing Endpoint..." : "Run Health Check Now"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleTogglePause}
            disabled={pausing}
            className="gap-2 text-xs border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:text-white"
          >
            {website.isPaused ? (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-400" />
                Resume Monitoring
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause Monitoring
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Website Header Card */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center text-emerald-400">
              <Globe className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold text-zinc-100">{website.name}</h2>
                {website.currentStatus === "OPERATIONAL" && (
                  <Badge variant="success">Operational</Badge>
                )}
                {website.currentStatus === "DOWN" && (
                  <Badge variant="destructive">Down</Badge>
                )}
                {website.currentStatus === "DEGRADED" && (
                  <Badge variant="warning">Degraded</Badge>
                )}
                {website.currentStatus === "MAINTENANCE" && (
                  <Badge variant="info">Maintenance</Badge>
                )}
                {website.currentStatus === "PAUSED" && (
                  <Badge variant="outline">Paused</Badge>
                )}
              </div>
              <div className="flex items-center gap-4 mt-1 text-xs text-zinc-400 font-mono">
                <a
                  href={website.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-400 flex items-center gap-1 transition-colors"
                >
                  {website.url}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span>• Method: {website.httpMethod}</span>
                <span>• Interval: Every {website.intervalMinutes}m</span>
                <span>• Timeout: {website.timeoutMs}ms</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-zinc-800 pt-4 md:pt-0 md:pl-6">
            <div>
              <span className="text-[11px] font-mono uppercase text-zinc-500 block">Health Score</span>
              <span
                className={`text-2xl font-bold font-mono ${
                  healthScore?.totalScore >= 90
                    ? "text-emerald-400"
                    : healthScore?.totalScore >= 75
                    ? "text-amber-400"
                    : "text-red-400"
                }`}
              >
                {healthScore?.totalScore || 100}/100
              </span>
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase text-zinc-500 block">Uptime (24h)</span>
              <span className="text-2xl font-bold font-mono text-zinc-100">
                {formatUptime(analytics?.uptimePercentage)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Latency Percentiles Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">P50 (Median)</span>
            <p className="text-lg font-bold font-mono text-zinc-200 mt-1">
              {formatMs(analytics?.latency?.p50)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">P95 Latency</span>
            <p className="text-lg font-bold font-mono text-amber-400 mt-1">
              {formatMs(analytics?.latency?.p95)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">P99 Latency</span>
            <p className="text-lg font-bold font-mono text-red-400 mt-1">
              {formatMs(analytics?.latency?.p99)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">Avg Latency</span>
            <p className="text-lg font-bold font-mono text-emerald-400 mt-1">
              {formatMs(analytics?.latency?.avg)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">Min Latency</span>
            <p className="text-lg font-bold font-mono text-zinc-300 mt-1">
              {formatMs(analytics?.latency?.min)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardContent className="p-4 text-center">
            <span className="text-[11px] font-mono uppercase text-zinc-500">Max Latency</span>
            <p className="text-lg font-bold font-mono text-zinc-300 mt-1">
              {formatMs(analytics?.latency?.max)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Latency Telemetry Chart */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-base font-semibold">Response Time Telemetry</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              High-resolution timing breakdown per health check
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <DashboardCharts data={chartPoints} websites={[website.name]} />
        </CardContent>
      </Card>

      {/* SSL & Health Score Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Deterministic Health Score Card */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              Deterministic Health Score Breakdown
            </CardTitle>
            <CardDescription className="text-xs">
              Mathematical scoring without non-deterministic AI dependency.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Uptime Reliability (Max 40 pts)</span>
              <span className="font-mono font-semibold text-zinc-200">
                {healthScore?.uptimeScore || 40} / 40
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Latency Performance (Max 30 pts)</span>
              <span className="font-mono font-semibold text-zinc-200">
                {healthScore?.latencyScore || 30} / 30
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Failure Frequency Rate (Max 15 pts)</span>
              <span className="font-mono font-semibold text-zinc-200">
                {healthScore?.failureScore || 15} / 15
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-zinc-800/60">
              <span className="text-zinc-400">Incident Stability (Max 15 pts)</span>
              <span className="font-mono font-semibold text-zinc-200">
                {healthScore?.incidentScore || 15} / 15
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 pt-1 leading-relaxed">
              Formula: {healthScore?.formulaExplanation}
            </p>
          </CardContent>
        </Card>

        {/* SSL Certificate Card */}
        <Card className="bg-zinc-900/60 border-zinc-800/80">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              SSL/TLS Certificate Status
            </CardTitle>
            <CardDescription className="text-xs">
              Automated TLS certificate tracking and expiration alerting.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs space-y-3">
            {website.sslCertificate ? (
              <>
                <div className="flex justify-between py-1.5 border-b border-zinc-800/60">
                  <span className="text-zinc-400">Issuer</span>
                  <span className="font-medium text-zinc-200 truncate max-w-[200px]">
                    {website.sslCertificate.issuer || "Unknown"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-zinc-800/60">
                  <span className="text-zinc-400">Days Remaining</span>
                  <span
                    className={`font-mono font-bold ${
                      website.sslCertificate.daysRemaining < 14
                        ? "text-red-400"
                        : website.sslCertificate.daysRemaining < 30
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {website.sslCertificate.daysRemaining} days
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-zinc-800/60">
                  <span className="text-zinc-400">Expiration Date</span>
                  <span className="font-mono text-zinc-300">
                    {website.sslCertificate.validTo
                      ? new Date(website.sslCertificate.validTo).toDateString()
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-zinc-400">Certificate Status</span>
                  <Badge variant={website.sslCertificate.isValid ? "success" : "destructive"}>
                    {website.sslCertificate.isValid ? "Valid & Trusted" : "Invalid / Expired"}
                  </Badge>
                </div>
              </>
            ) : (
              <div className="p-4 text-center text-zinc-500">
                {website.url.startsWith("https://")
                  ? "SSL certificate check queued. Run a manual health check to refresh."
                  : "SSL monitoring is disabled (HTTP URL)."}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Health Checks Table */}
      <Card className="bg-zinc-900/60 border-zinc-800/80">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Recent Health Checks</CardTitle>
          <CardDescription className="text-xs text-zinc-400">
            Chronological audit log of individual probes and response measurements
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-950/40 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800/80">
                <tr>
                  <th className="py-3 px-6">Timestamp</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4">HTTP Status</th>
                  <th className="py-3 px-4">Response Time</th>
                  <th className="py-3 px-4">Error / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {checks.slice(0, 15).map((chk) => (
                  <tr key={chk.id} className="hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3 px-6 font-mono text-zinc-400">
                      {new Date(chk.checkedAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      {chk.isSuccess ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Success
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-red-400 font-medium">
                          <XCircle className="h-3.5 w-3.5" />
                          Failed
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold">
                      {chk.statusCode ? (
                        <span
                          className={
                            chk.statusCode >= 200 && chk.statusCode < 400
                              ? "text-emerald-400"
                              : "text-red-400"
                          }
                        >
                          HTTP {chk.statusCode}
                        </span>
                      ) : (
                        <span className="text-zinc-500">N/A</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-300">
                      {formatMs(chk.responseTimeMs)}
                    </td>
                    <td className="py-3 px-4 text-zinc-400 truncate max-w-xs">
                      {chk.errorMessage || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
