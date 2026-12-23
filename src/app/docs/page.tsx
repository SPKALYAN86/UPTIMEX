import Link from "next/link";
import { Send } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const toc = [
  { id: "worker", label: "How checks run" },
  { id: "ssrf", label: "Outbound request safety" },
  { id: "telegram", label: "Telegram setup" },
  { id: "api", label: "REST API" },
];

const endpoints = [
  {
    method: "GET",
    path: "/api/websites",
    desc: "List the signed-in user's sites with a summary of recent checks.",
  },
  {
    method: "POST",
    path: "/api/websites",
    desc: "Add a site. Validates the URL, runs the SSRF check and saves the schedule.",
  },
  {
    method: "POST",
    path: "/api/websites/:id/check",
    desc: "Run a health check right now instead of waiting for the next interval.",
  },
  {
    method: "GET",
    path: "/api/websites/:id/analytics",
    desc: "P50/P95/P99 latency, uptime percentage and health score for a site.",
  },
  {
    method: "GET",
    path: "/api/status/:slug",
    desc: "Public payload behind a status page.",
  },
  {
    method: "POST",
    path: "/api/ai/explain-error",
    desc: "Returns a plain-English explanation and checklist for an error.",
  },
];

export default function DocsPage() {
  return (
    <div className="grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-14 sm:px-8 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay-700">
            Documentation
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
            How UptimeX actually works.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            A short tour of the moving parts: the worker, the SSRF guard, the Telegram bot and
            the API endpoints. If you only want to use the dashboard, you don&rsquo;t need any
            of this.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-clay-700"
            >
              Go to dashboard
            </Link>
            <Link
              href="/dashboard/websites/new"
              className="rounded-lg border border-ink/15 px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:border-ink/30 hover:text-ink"
            >
              Add your first site
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[200px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-1 border-l border-ink/15 pl-4">
              <p className="pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                On this page
              </p>
              {toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block py-1 text-sm text-ink-soft transition-colors hover:text-clay-700"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </aside>

          <div className="min-w-0 space-y-16">
            <section id="worker" className="scroll-mt-24 space-y-4">
              <div>
                <span className="font-display text-2xl text-clay-600">01</span>
                <h2 className="mt-1 font-display text-2xl font-medium">
                  A separate worker runs the checks
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft">
                UptimeX is two processes. The Next.js app handles sign-in, the dashboard, API
                routes and settings. A long-running Node process reads the schedule from Redis
                through BullMQ, runs the checks, records latency, opens and closes incidents,
                and dispatches Telegram messages.
              </p>
              <div className="overflow-hidden rounded-xl border border-ink/10 bg-ink p-5 font-mono text-xs leading-relaxed text-paper/85">
                <p className="text-clay-300"># web tier — port 3000</p>
                <p className="text-paper/65">
                  Auth, dashboard, REST endpoints, configuration changes.
                </p>
                <p className="mt-4 text-clay-300"># worker process — worker/index.ts</p>
                <p className="text-paper/65">
                  Reads intervals, enqueues jobs, fetches URLs, stores results, sends alerts.
                </p>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft">
                Keeping the loop out of a serverless function means checks don&rsquo;t get
                killed halfway through a slow response.
              </p>
            </section>

            <section id="ssrf" className="scroll-mt-24 space-y-4">
              <div>
                <span className="font-display text-2xl text-clay-600">02</span>
                <h2 className="mt-1 font-display text-2xl font-medium">
                  Outbound requests are checked before they leave
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft">
                Because users choose the URLs we fetch, the request path in{" "}
                <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-[12px]">
                  src/lib/security/ssrf.ts
                </code>{" "}
                validates every target first:
              </p>
              <ul className="space-y-2.5 text-sm leading-relaxed text-ink-soft">
                <li className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clay-500" />
                  <span>
                    <strong className="font-medium text-ink">Loopback:</strong> rejects
                    127.0.0.0/8 and localhost.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clay-500" />
                  <span>
                    <strong className="font-medium text-ink">Private ranges:</strong> blocks
                    10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clay-500" />
                  <span>
                    <strong className="font-medium text-ink">Cloud metadata:</strong> blocks
                    169.254.169.254 and friends used by AWS, GCP, Azure and DigitalOcean.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-clay-500" />
                  <span>
                    <strong className="font-medium text-ink">DNS rebinding:</strong> resolves
                    IPv4 and IPv6 through system DNS and re-checks on every request.
                  </span>
                </li>
              </ul>
            </section>

            <section id="telegram" className="scroll-mt-24 space-y-4">
              <div>
                <span className="font-display text-2xl text-clay-600">03</span>
                <h2 className="mt-1 font-display text-2xl font-medium">Setting up Telegram</h2>
              </div>
              <ol className="space-y-3 rounded-xl border border-ink/10 bg-paper-light p-6 text-sm leading-relaxed text-ink-soft">
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-clay-600">1.</span>
                  <span>
                    Open{" "}
                    <a
                      href="https://t.me/BotFather"
                      target="_blank"
                      className="font-medium text-clay-700 underline decoration-clay-300 underline-offset-2"
                    >
                      @BotFather
                    </a>{" "}
                    in Telegram.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-clay-600">2.</span>
                  <span>
                    Send <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-[12px]">/newbot</code>{" "}
                    and follow the prompts to pick a name and username.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-clay-600">3.</span>
                  <span>Copy the HTTP API token BotFather gives you.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs text-clay-600">4.</span>
                  <span>
                    In UptimeX, open <strong className="font-medium text-ink">Telegram bot</strong>,
                    paste the token and your chat ID, then hit{" "}
                    <strong className="font-medium text-ink">Verify &amp; connect</strong>.
                  </span>
                </li>
              </ol>
              <p className="flex items-center gap-2 text-xs text-ink-muted">
                <Send className="h-3.5 w-3.5 text-clay-600" />
                Bot tokens are encrypted at rest with AES-256-GCM.
              </p>
            </section>

            <section id="api" className="scroll-mt-24 space-y-4">
              <div>
                <span className="font-display text-2xl text-clay-600">04</span>
                <h2 className="mt-1 font-display text-2xl font-medium">REST API</h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft">
                The dashboard uses these endpoints. They are session-cookie authenticated, so
                call them from the signed-in app or an authenticated client.
              </p>
              <div className="overflow-x-auto rounded-xl border border-ink/10 bg-paper-light">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-ink/10 text-[11px] uppercase tracking-wider text-ink-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Method</th>
                      <th className="px-4 py-3 font-semibold">Endpoint</th>
                      <th className="px-4 py-3 font-semibold">What it does</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {endpoints.map((ep) => (
                      <tr key={`${ep.method}-${ep.path}`}>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                              ep.method === "GET"
                                ? "bg-emerald-500/15 text-emerald-800"
                                : "bg-clay-500/15 text-clay-800"
                            }`}
                          >
                            {ep.method}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-ink">{ep.path}</td>
                        <td className="px-4 py-3 text-xs leading-relaxed text-ink-soft">
                          {ep.desc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
