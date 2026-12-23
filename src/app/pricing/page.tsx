import Link from "next/link";
import { Check } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const tiers = [
  {
    name: "Free",
    price: "$0",
    blurb: "For side projects, portfolios and the one site you really care about.",
    features: [
      "Up to 5 websites",
      "Check every 5 minutes",
      "SSRF & DNS checks built in",
      "Telegram downtime alerts",
      "SSL expiry tracking",
      "1 public status page",
      "Plain-English error notes",
      "24 hours of response-time history",
    ],
    cta: "Start for free",
    href: "/register",
    featured: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/ month",
    blurb: "For freelancers and small teams looking after client sites in production.",
    features: [
      "Up to 30 websites",
      "Check every minute",
      "SSRF & DNS checks built in",
      "Telegram alerts with cooldowns",
      "SSL reminders at 30, 14, 7 & 3 days",
      "Unlimited public status pages",
      "Scheduled maintenance windows",
      "Priority error diagnostics",
      "30 days of analytics & P50/P95/P99",
    ],
    cta: "Start 14-day trial",
    href: "/register",
    featured: true,
  },
  {
    name: "Agency",
    price: "$49",
    period: "/ month",
    blurb: "For agencies running a lot of sites and needing tighter response times.",
    features: [
      "Unlimited websites",
      "Check every 30 seconds",
      "Checks from multiple regions",
      "Custom domain on status pages",
      "PDF incident reports",
      "Telegram groups & webhooks",
      "Separate worker queue for your account",
      "99.99% monitoring SLA",
    ],
    cta: "Get in touch",
    href: "/register",
    featured: false,
  },
];

export default function PricingPage() {
  return (
    <div className="grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay-700">
              Pricing
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
              Honest prices. No &ldquo;contact sales&rdquo; maze.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              Start on the free plan and move up only when you need faster checks or more
              sites. Monthly billing, cancel whenever.
            </p>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-ink-muted">
            Prices are in USD. One bill per account, no per-seat maths, no setup fees.
          </p>
        </div>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative flex flex-col rounded-2xl border p-7 ${
                tier.featured
                  ? "border-ink bg-ink text-paper-light shadow-[0_24px_60px_-32px_rgba(28,25,23,0.7)]"
                  : "border-ink/10 bg-paper-light"
              }`}
            >
              {tier.featured && (
                <span className="absolute -top-3 left-7 rounded-full bg-clay-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-paper-light">
                  Most teams pick this
                </span>
              )}

              <div className="flex items-baseline justify-between gap-3">
                <h2
                  className={`font-display text-2xl font-medium ${
                    tier.featured ? "text-paper-light" : "text-ink"
                  }`}
                >
                  {tier.name}
                </h2>
                <div className="flex items-baseline gap-1">
                  <span
                    className={`font-display text-4xl font-medium ${
                      tier.featured ? "text-paper-light" : "text-ink"
                    }`}
                  >
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span
                      className={`text-xs ${
                        tier.featured ? "text-paper/60" : "text-ink-muted"
                      }`}
                    >
                      {tier.period}
                    </span>
                  )}
                </div>
              </div>

              <p
                className={`mt-2 min-h-[2.5rem] text-sm leading-relaxed ${
                  tier.featured ? "text-paper/70" : "text-ink-soft"
                }`}
              >
                {tier.blurb}
              </p>

              <ul
                className={`mt-6 flex-1 space-y-2.5 border-t pt-6 text-sm ${
                  tier.featured
                    ? "border-paper/15 text-paper/85"
                    : "border-ink/10 text-ink-soft"
                }`}
              >
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        tier.featured ? "text-clay-300" : "text-clay-600"
                      }`}
                      strokeWidth={2}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={tier.href}
                className={`mt-8 block rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors ${
                  tier.featured
                    ? "bg-clay-500 text-ink hover:bg-clay-400"
                    : "bg-ink text-paper hover:bg-clay-700"
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ink/15 pt-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>Questions about which plan fits? Reply to any email we send you.</p>
          <Link
            href="/docs"
            className="font-medium text-clay-700 underline decoration-clay-300 underline-offset-4 hover:text-clay-800"
          >
            Read the docs first &rarr;
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
