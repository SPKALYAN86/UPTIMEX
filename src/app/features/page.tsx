import Link from "next/link";
import {
  Activity,
  Globe,
  ShieldCheck,
  Send,
  Sparkles,
  Clock,
  Share2,
  BarChart3,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const features = [
  {
    title: "Website checks that run on time",
    description:
      "A separate worker process picks up checks from a Redis queue and runs them on schedule. It lives outside the web app, so a slow page can't stall the rest of your checks.",
    icon: Activity,
  },
  {
    title: "Safe by default outbound requests",
    description:
      "Before fetching a URL we resolve its DNS and refuse loopback, private network ranges and cloud metadata addresses. That closes the usual SSRF loopholes.",
    icon: ShieldCheck,
  },
  {
    title: "One incident per outage",
    description:
      "A site has to fail a couple of times before we call it an incident, and it has to recover a couple of times before we close it. Text updates are tracked as the incident moves from investigating to resolved.",
    icon: CheckCircle2,
  },
  {
    title: "Alerts in Telegram",
    description:
      "Hook up a bot with BotFather and get formatted messages for downtime and recovery. Bot tokens are encrypted at rest, and repeat alerts are rate-limited.",
    icon: Send,
  },
  {
    title: "A health score you can explain",
    description:
      "Each site gets a score out of 100 based on uptime (40%), response time (30%), failure frequency (15%) and incident history (15%). Open the card and the arithmetic is right there.",
    icon: BarChart3,
  },
  {
    title: "Error notes in plain English",
    description:
      "When something fails, UptimeX writes a short explanation of what a 502, 504 or connection error usually means and what to check first. If the AI provider is down, a built-in lookup takes over.",
    icon: Sparkles,
  },
  {
    title: "Status pages you can share",
    description:
      "Pick which sites belong on a public page, give it a name, and share one URL. Customers see current state and recent incidents, not your internal config.",
    icon: Share2,
  },
  {
    title: "Certificate expiry reminders",
    description:
      "Every TLS connection gets its certificate inspected. You'll hear from us 30, 14, 7 and 3 days before it expires, while there's still time to renew.",
    icon: Globe,
  },
  {
    title: "Planned maintenance",
    description:
      "Schedule a window ahead of time and checks will mark the site as under maintenance instead of firing off false alarms during your deploy.",
    icon: Clock,
  },
];

export default function FeaturesPage() {
  return (
    <div className="grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-16 sm:px-8 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay-700">
            Features
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">
            Everything you need to keep an eye on a few sites.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            No feature maze. Each piece below is here because it makes monitoring more useful
            or less annoying.
          </p>
        </div>

        <div className="mt-14 grid gap-x-12 gap-y-10 border-t border-ink/15 pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => (
            <div key={feat.title}>
              <feat.icon className="h-5 w-5 text-clay-600" strokeWidth={1.7} />
              <h2 className="mt-3 font-display text-lg font-medium leading-snug">
                {feat.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{feat.description}</p>
            </div>
          ))}
        </div>

        <section className="mt-20 grid gap-8 rounded-2xl border border-ink/10 bg-paper-light p-8 sm:grid-cols-2 sm:p-10">
          <div>
            <h2 className="font-display text-2xl font-medium">What it isn&rsquo;t</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              We&rsquo;d rather tell you up front than have you find out later.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-ink-soft">
            <li className="flex gap-3">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-clay-600" />
              <span>
                <strong className="font-medium text-ink">Not an AI uptime oracle.</strong> The AI
                part only explains errors after the fact. A health check is a plain HTTP request
                and the score is plain arithmetic.
              </span>
            </li>
            <li className="flex gap-3">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-clay-600" />
              <span>
                <strong className="font-medium text-ink">Not an all-in-one observability suite.</strong>{" "}
                No log ingestion, APM traces or 60 dashboards. It tells you whether a URL is up
                and how fast it answered.
              </span>
            </li>
            <li className="flex gap-3">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-clay-600" />
              <span>
                <strong className="font-medium text-ink">Not a spam machine.</strong> One outage
                does not mean forty Telegram messages. Thresholds and cooldowns are on by default.
              </span>
            </li>
          </ul>
        </section>

        <section className="mt-16 flex flex-col items-start justify-between gap-5 border-t border-ink/15 pt-10 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-medium">Worth a try?</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              The free plan covers five sites and Telegram alerts. It takes about a minute to set up.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-clay-700"
          >
            Create an account &rarr;
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
