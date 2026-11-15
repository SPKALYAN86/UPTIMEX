"use client";

import { useState } from "react";
import { Sparkles, AlertTriangle, CheckCircle2, ShieldCheck, Terminal, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function AIWorkbench() {
  const [statusCode, setStatusCode] = useState<number | "">(502);
  const [errorType, setErrorType] = useState("HTTP_502");
  const [errorMessage, setErrorMessage] = useState("Bad Gateway - Upstream server crashed or unreachable");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const presets = [
    { label: "502 Bad Gateway", code: 502, type: "HTTP_502", msg: "Invalid response from upstream backend service" },
    { label: "504 Gateway Timeout", code: 504, type: "TIMEOUT", msg: "Upstream database or microservice timed out" },
    { label: "500 Internal Error", code: 500, type: "HTTP_500", msg: "Unhandled exception in application runtime" },
    { label: "Connection Refused", code: "", type: "ECONNREFUSED", msg: "connect ECONNREFUSED 198.51.100.1:443" },
    { label: "SSL Certificate Expired", code: "", type: "SSL_ERROR", msg: "certificate has expired" },
  ];

  const handleRunDiagnostic = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/explain-error", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          statusCode: statusCode === "" ? null : Number(statusCode),
          errorType,
          errorMessage,
        }),
      });
      const data = await res.json();
      setResult(data.explanation);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Principle Callout */}
      <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-zinc-300 leading-relaxed flex items-start gap-3 backdrop-blur-md">
        <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-emerald-400 block mb-0.5">
            Architecture Guarantee: Deterministic Monitoring Core
          </span>
          UptimeX uses 100% deterministic software engineering to measure latency, calculate uptime, and detect downtime. AI is an optional intelligence layer strictly dedicated to translating cryptic errors into actionable human explanations without blocking health checks.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Diagnostic Input Panel */}
        <Card className="bg-zinc-900/60 border-zinc-800/80 lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Terminal className="h-4 w-4 text-emerald-400" />
              Incident Simulator
            </CardTitle>
            <CardDescription className="text-xs">
              Test how UptimeX Intelligence analyzes various server failures.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Failure Presets</Label>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setStatusCode(p.code as any);
                      setErrorType(p.type);
                      setErrorMessage(p.msg);
                    }}
                    className="px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300 hover:border-emerald-500/50 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sc" className="text-xs">HTTP Status Code</Label>
              <Input
                id="sc"
                type="number"
                placeholder="e.g. 502"
                value={statusCode}
                onChange={(e) => setStatusCode(e.target.value ? Number(e.target.value) : "")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="et" className="text-xs">Error Type / Code</Label>
              <Input
                id="et"
                placeholder="HTTP_502, TIMEOUT, ECONNREFUSED"
                value={errorType}
                onChange={(e) => setErrorType(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="em" className="text-xs">Raw Error Message</Label>
              <Input
                id="em"
                placeholder="Server returned HTTP 502 Bad Gateway"
                value={errorMessage}
                onChange={(e) => setErrorMessage(e.target.value)}
              />
            </div>

            <Button
              onClick={handleRunDiagnostic}
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs gap-2"
            >
              <Sparkles className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Diagnosing..." : "Run AI Diagnostic"}
            </Button>
          </CardContent>
        </Card>

        {/* Diagnostic Results Panel */}
        <div className="lg:col-span-2">
          {!result ? (
            <Card className="bg-zinc-900/60 border-zinc-800/80 h-full flex items-center justify-center">
              <CardContent className="p-12 text-center">
                <Sparkles className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                <h4 className="text-sm font-semibold text-zinc-200">Awaiting Diagnostic Input</h4>
                <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                  Select a failure preset or input custom error codes to generate root-cause explanations and recovery suggestions.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase text-zinc-500 block">Technical Error</span>
                  <span className="text-sm font-bold text-zinc-100">{result.technicalError}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={result.severityAssessment === "CRITICAL" ? "destructive" : "warning"}>
                    {result.severityAssessment} Severity
                  </Badge>
                  {result.isFallback && (
                    <Badge variant="outline" className="text-[10px]">Deterministic Core</Badge>
                  )}
                </div>
              </div>

              <Card className="bg-zinc-900/60 border-zinc-800/80">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-zinc-200">Human Explanation</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-zinc-300 leading-relaxed">
                  {result.humanExplanation}
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-zinc-900/60 border-zinc-800/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-amber-400 flex items-center gap-2">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Possible Causes
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-zinc-300">
                    <ul className="space-y-1.5 list-disc list-inside">
                      {result.possibleCauses?.map((c: string, i: number) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card className="bg-zinc-900/60 border-zinc-800/80">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Troubleshooting Steps
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-zinc-300">
                    <ol className="space-y-1.5 list-decimal list-inside">
                      {result.troubleshootingSteps?.map((s: string, i: number) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
