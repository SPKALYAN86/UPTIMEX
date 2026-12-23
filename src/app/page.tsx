import Link from "next/link";
import {
  Bell,
  ShieldCheck,
  Clock,
  BarChart3,
  Globe,
  Send,
  FileText,
  Wrench,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const checks = [
  { name: "acme-storefront.com", state: "Up", ms: "184 ms", bars: [5, 4, 6, 4, 5, 6, 4, 5, 5, 4, 6, 5] },
  { name: "docs.acme.dev", state: "Up", ms: "96 ms", bars: [3, 3, 4, 3, 3, 2, 3, 3, 4, 3, 3, 3] },
  { name: "api.acme.dev", state: "Slow", ms: "1.42 s", bars: [4, 5, 4, 6, 5, 8, 10, 9, 8, 7, 9, 10] },
];

const features = [
  {
    icon: Send,
    title: "Alerts where you already are",
    body: "Connect a Telegram bot and get a message when a check starts failing, plus another when it recovers. No email digest you'll never open.",
  },
  {
    icon: ShieldCheck,
    title: "SSL expiry warnings",
    body: "We look at the certificate on each check and nudge you at 30, 14, 7 and 3 days before it runs out.",
  },
  {
    icon: BarChart3,
    title: "Response times, plainly shown",
    body: "See how fast pages answer over time, with P50, P95 and P99 numbers for the days you want to dig in.",
  },
  {
    icon: FileText,
    title: "Public status pages",
    body: "One link to share with customers when things are fine and when they aren't. No internal details exposed.",
  },
  {
    icon: Clock,
    title: "Maintenance windows",
    body: "Tell UptimeX about planned work up front and it will stay quiet while you deploy.",
  },
  {
    icon: Wrench,
    title: "Plain-English error notes",
    body: "For a 502, timeout or refused connection, UptimeX writes down what probably happened and what to check first. The uptime decision itself never depends on AI.",
  },
];

export default function LandingPage() {
  return (
    <div className="grain flex min-h-screen flex-col bg-paper text-ink selection:bg-clay-200 selection:text-ink">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-ink/10">
          <div className="paper-lines pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-24">
            <div>
              <p className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-clay-700">
                <span className="h-1.5 w-6 rounded-full bg-clay-500" />
                Uptime monitoring without the noise
              </p>
              <h1 className="font-display text-[2.6rem] font-medium leading-[1.08] tracking-tight text-ink sm:text-6xl">
                Find out your site is down{" "}
                <span className="highlight-swipe">before your customers do.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                UptimeX checks your websites on a schedule, watches response times and
                certificate expiry, and sends you a Telegram message when something breaks.
                That&rsquo;s the whole idea.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-clay-600 px-6 py-3 text-sm font-semibold text-paper-light transition-colors hover:bg-clay-700"
                >
                  Start monitoring, free
                  <span aria-hidden="true">&rarr;</span>
                </Link>
                <Link
                  href="#how-it-works"
                  className="text-sm font-medium text-ink-soft underline decoration-ink/20 underline-offset-4 transition-colors hover:text-ink"
                >
                  See how checks work
                </Link>
              </div>

              <p className="mt-5 text-xs text-ink-muted">
                Free for 5 sites. No card, no onboarding call, no sales emails.
              </p>
            </div>

            {/* Product preview */}
            <div className="relative mx-auto w-full max-w-md lg:mx-0">
              <div className="rotate-[-1.2deg] rounded-2xl border border-ink/10 bg-paper-light p-4 shadow-[0_24px_60px_-30px_rgba(28,25,23,0.45)]">
                <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-clay-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                  </div>
                  <span className="font-mono text-[11px] text-ink-muted">uptimex / live checks</span>
                </div>

                <div className="space-y-3 py-4">
                  {checks.map((site) => (
                    <div
                      key={site.name}
                      className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink">{site.name}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              site.state === "Up" ? "bg-emerald-500" : "bg-amber-500"
                            }`}
                          />
                          {site.state} &middot; {site.ms}
                        </p>
                      </div>
                      <div className="flex h-8 items-end gap-[3px]" aria-hidden="true">
                        {site.bars.map((h, i) => (
                          <span
                            key={i}
                            style={{ height: `${h * 3}px` }}
                            className={`w-1.5 rounded-sm ${
                              site.state === "Up" ? "bg-emerald-400/70" : "bg-amber-400/80"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-lg bg-ink/5 px-3 py-2 text-[11px] text-ink-muted">
                  <span>30 checks in the last hour</span>
                  <span className="font-mono">29 ok &middot; 1 slow</span>
                </div>
              </div>

              {/* Alert note */}
              <div className="relative z-10 mx-auto -mt-5 w-[88%] rotate-[1deg] rounded-xl border border-ink/10 bg-white p-3.5 shadow-[0_16px_40px_-24px_rgba(28,25,23,0.5)]">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2aabee]/15 text-[#1d8fca]">
                    <Send className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink">UptimeX bot &middot; 2m ago</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                      <span className="font-medium">api.acme.dev</span> returned 504 after 10s.
                      The upstream server is likely overloaded. We&rsquo;ll check again in a minute.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Short factual strip */}
        <section className="border-b border-ink/10 bg-paper-light">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-4 px-5 py-6 text-sm text-ink-soft sm:px-8 md:grid-cols-4">
            {[
              "HTTP checks every 1–5 min",
              "Telegram downtime alerts",
              "SSL expiry reminders",
              "No credit card to start",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-clay-500" />
                {item}
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay-700">
              How it works
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">
              Three steps. Then you can forget about it.
            </h2>
          </div>

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              {
                n: "01",
                title: "Paste in a URL",
                body: "Give it a name, a URL and how often to check. Pick between every minute or every five minutes, and set how many failures should trigger an alert.",
              },
              {
                n: "02",
                title: "We keep watch",
                body: "A background worker sends plain HTTP requests on schedule, records latency, and checks the TLS certificate. It runs outside the web app so checks don't get cut short.",
              },
              {
                n: "03",
                title: "You hear when it matters",
                body: "After a couple of failures in a row, you get one Telegram message. When the site answers properly again, you get another. No alert storms.",
              },
            ].map((step) => (
              <div key={step.n} className="border-t border-ink/15 pt-5">
                <span className="font-display text-2xl text-clay-600">{step.n}</span>
                <h3 className="mt-3 font-display text-xl font-medium">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="border-y border-ink/10 bg-paper-light">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay-700">
                  What you get
                </p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl">
                  The useful bits, without a control panel full of knobs.
                </h2>
              </div>
              <Link
                href="/features"
                className="text-sm font-medium text-clay-700 underline decoration-clay-300 underline-offset-4 hover:text-clay-800"
              >
                Full feature list &rarr;
              </Link>
            </div>

            <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div key={feature.title}>
                  <feature.icon className="h-5 w-5 text-clay-600" strokeWidth={1.7} />
                  <h3 className="mt-3 font-display text-lg font-medium">{feature.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{feature.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Maker's note */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="grid overflow-hidden rounded-3xl border border-ink/10 bg-ink text-paper-light lg:grid-cols-[1.2fr_0.8fr]">
            <div className="p-8 sm:p-12">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay-300">
                Why it&rsquo;s built this way
              </p>
              <h2 className="mt-4 font-display text-2xl font-medium leading-snug sm:text-3xl">
                Monitoring should be boring.
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-paper/75">
                <p>
                  UptimeX started because I was tired of finding out a client site was down
                  from the client. Most monitoring tools are either too big for a handful of
                  sites or charge you for the basics.
                </p>
                <p>
                  So the rules here are simple: checks are ordinary HTTP requests, the health
                  score is arithmetic you can inspect, and AI is only used to write a helpful
                  note about an error. It never decides whether your site is up.
                </p>
                <p className="text-paper/90">— the person who built UptimeX</p>
              </div>
            </div>
            <div className="border-t border-paper/10 bg-white/[0.03] p-8 sm:p-10 lg:border-l lg:border-t-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper/50">
                Kept deliberately small
              </p>
              <ul className="mt-5 space-y-3.5 text-sm text-paper/80">
                <li className="flex gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  Checks refuse to call localhost, private IP ranges or cloud metadata endpoints.
                </li>
                <li className="flex gap-2.5">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  Alerts are deduplicated and cooled down, so one outage is one message.
                </li>
                <li className="flex gap-2.5">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  Your data stays yours. Export or delete what you need, no lock-in theatre.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-ink/10 bg-paper-dark/50">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 sm:px-8 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-medium tracking-tight">
                Put your sites on watch.
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                Five sites, five-minute checks and Telegram alerts are free. Upgrade only if
                you need faster checks.
              </p>
            </div>
            <Link
              href="/register"
              className="shrink-0 rounded-lg bg-ink px-6 py-3 text-sm font-semibold text-paper transition-colors hover:bg-clay-700"
            >
              Create your account &rarr;
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
