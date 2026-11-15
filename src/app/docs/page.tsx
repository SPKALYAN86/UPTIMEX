import Link from "next/link";
import { Activity, BookOpen, Terminal, Code2, Server, Shield, Send } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="h-16 border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md px-6 sm:px-12 flex items-center justify-between sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center">
            <Activity className="h-5 w-5 text-zinc-950 stroke-[2.5]" />
          </div>
          <span className="font-bold text-lg text-zinc-100">
            Uptime<span className="text-emerald-400">X</span> Docs
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button size="sm" className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs">
              Go to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto py-16 px-6 sm:px-12 space-y-12">
        <div className="space-y-3">
          <h1 className="text-3xl font-extrabold text-zinc-100">Platform Documentation & Architecture</h1>
          <p className="text-sm text-zinc-400">
            Learn how UptimeX executes health checks, processes background queues, guards against SSRF, and interfaces with Telegram.
          </p>
        </div>

        {/* 1. Worker Architecture */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-zinc-200 flex items-center gap-2">
            <Server className="h-5 w-5 text-emerald-400" />
            1. Dedicated Background Monitoring Worker
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Unlike simple demo projects that try to run infinite loops inside serverless Next.js route handlers, UptimeX splits the workload into two distinct decoupled tiers:
          </p>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 font-mono text-xs text-zinc-300 space-y-2">
            <p className="text-emerald-400">// Next.js Web Tier (Port 3000)</p>
            <p>Handles user authentication, dashboard UI, REST API endpoints, and configuration updates.</p>
            <p className="text-emerald-400 mt-2">// Background Worker Service (worker/index.ts)</p>
            <p>Runs continuously on Node.js using BullMQ + Redis. Evaluates intervals, enqueues jobs, measures latency, detects outages, and dispatches Telegram notifications.</p>
          </div>
        </section>

        {/* 2. SSRF Protection */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-zinc-200 flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-400" />
            2. Anti-SSRF & DNS Rebinding Security Policy
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Outbound requests are strictly guarded in <code className="text-emerald-400">src/lib/security/ssrf.ts</code>:
          </p>
          <ul className="list-disc list-inside text-xs text-zinc-400 space-y-1.5">
            <li><b>Loopback Filter:</b> Rejects 127.0.0.0/8 and localhost.</li>
            <li><b>Private RFC-1918 Subnets:</b> Blocks 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16.</li>
            <li><b>Cloud Metadata Endpoints:</b> Blocks 169.254.169.254 (AWS, GCP, Azure, DigitalOcean instance metadata).</li>
            <li><b>DNS Rebinding Protection:</b> Resolves all IPv4 and IPv6 addresses via system DNS before initiating fetch.</li>
          </ul>
        </section>

        {/* 3. Telegram Bot Setup Guide */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-zinc-200 flex items-center gap-2">
            <Send className="h-5 w-5 text-emerald-400" />
            3. Telegram Bot Integration Setup
          </h2>
          <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-3 text-xs text-zinc-300">
            <p><b>Step 1:</b> Message <a href="https://t.me/BotFather" target="_blank" className="text-emerald-400 underline">@BotFather</a> on Telegram.</p>
            <p><b>Step 2:</b> Type <code>/newbot</code> and follow the prompts to choose a bot name and username (e.g. <code>MyUptimeBot</code>).</p>
            <p><b>Step 3:</b> Copy the generated HTTP API Token provided by BotFather.</p>
            <p><b>Step 4:</b> In UptimeX, navigate to <b>Telegram Bot</b>, paste the token and your Chat ID, and click <b>Verify & Connect</b>.</p>
            <p className="text-zinc-500 italic text-[11px]">Note: All bot tokens are encrypted at rest using AES-256-GCM.</p>
          </div>
        </section>

        {/* 4. REST API Reference */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-zinc-200 flex items-center gap-2">
            <Code2 className="h-5 w-5 text-emerald-400" />
            4. REST API Reference
          </h2>
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-900 font-mono text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Endpoint</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800 font-mono text-[11px] text-zinc-300">
                <tr>
                  <td className="py-2.5 px-4 text-emerald-400">GET</td>
                  <td className="py-2.5 px-4">/api/websites</td>
                  <td className="py-2.5 px-4 font-sans">List user's monitored websites with summary telemetry.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-blue-400">POST</td>
                  <td className="py-2.5 px-4">/api/websites</td>
                  <td className="py-2.5 px-4 font-sans">Create a website with interval, timeout, and SSRF check.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-blue-400">POST</td>
                  <td className="py-2.5 px-4">/api/websites/:id/check</td>
                  <td className="py-2.5 px-4 font-sans">Trigger an on-demand manual health check.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-emerald-400">GET</td>
                  <td className="py-2.5 px-4">/api/websites/:id/analytics</td>
                  <td className="py-2.5 px-4 font-sans">Returns P50/P95/P99 latency, uptime %, and health score.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-emerald-400">GET</td>
                  <td className="py-2.5 px-4">/api/status/:slug</td>
                  <td className="py-2.5 px-4 font-sans">Public status page telemetry payload.</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-4 text-blue-400">POST</td>
                  <td className="py-2.5 px-4">/api/ai/explain-error</td>
                  <td className="py-2.5 px-4 font-sans">AI-powered root cause and troubleshooting analysis.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
