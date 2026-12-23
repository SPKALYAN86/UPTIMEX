"use client";

import { useState } from "react";
import { FileText, AlertTriangle, CheckCircle2, ShieldCheck, Terminal } from "lucide-react";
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
      {/* How this fits in */}
      <div className="flex items-start gap-3 rounded-2xl border border-clay-500/25 bg-clay-500/[0.07] p-4 text-xs leading-relaxed text-zinc-300">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-clay-300" />
        <div>
          <span className="mb-0.5 block font-medium text-clay-200">
            This is separate from your uptime checks
          </span>
          Checks, uptime percentages and status changes never touch AI. This page only turns a
          raw error into a readable note. If the AI call fails, a built-in lookup answers instead.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Diagnostic Input Panel */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-lg font-medium">
              <Terminal className="h-4 w-4 text-clay-300" />
              Try an error
            </CardTitle>
            <CardDescription className="text-xs">
              Pick a common failure or type in your own, then see how the note reads.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Common failures</Label>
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
                    className="px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800 text-[11px] text-zinc-300 hover:border-clay-500/50 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sc" className="text-xs">Status code</Label>
              <Input
                id="sc"
                type="number"
                placeholder="e.g. 502"
                value={statusCode}
                onChange={(e) => setStatusCode(e.target.value ? Number(e.target.value) : "")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="et" className="text-xs">Error type</Label>
              <Input
                id="et"
                placeholder="HTTP_502, TIMEOUT, ECONNREFUSED"
                value={errorType}
                onChange={(e) => setErrorType(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="em" className="text-xs">Error message</Label>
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
              className="w-full gap-2 text-xs"
            >
              <FileText className="h-3.5 w-3.5" />
              {loading ? "Writing a note..." : "Write an explanation"}
            </Button>
          </CardContent>
        </Card>

        {/* Diagnostic Results Panel */}
        <div className="lg:col-span-2">
          {!result ? (
            <Card className="flex h-full items-center justify-center">
              <CardContent className="p-12 text-center">
                <FileText className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
                <h4 className="text-sm font-medium text-zinc-200">Nothing to explain yet</h4>
                <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-zinc-400">
                  Choose a common failure on the left, or paste an error you&rsquo;ve seen in your
                  logs. You&rsquo;ll get a short explanation and a few things to check.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono uppercase text-zinc-500 block">Error</span>
                  <span className="text-sm font-bold text-zinc-100">{result.technicalError}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={result.severityAssessment === "CRITICAL" ? "destructive" : "warning"}>
                    {result.severityAssessment === "CRITICAL"
                      ? "Needs attention now"
                      : result.severityAssessment === "HIGH"
                      ? "Worth checking"
                      : "Minor"}
                  </Badge>
                  {result.isFallback && (
                    <Badge variant="outline" className="text-[10px]">Built-in guide</Badge>
                  )}
                </div>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold text-zinc-200">In plain English</CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-zinc-300 leading-relaxed">
                  {result.humanExplanation}
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-amber-400 flex items-center gap-2">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Likely causes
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

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-semibold text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      What to check next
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
