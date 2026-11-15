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
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FeaturesPage() {
  const features = [
    {
      title: "Automated Website Monitoring Engine",
      description: "Scheduled health checks powered by Redis and BullMQ. Scalable background workers run outside Next.js serverless functions with sub-millisecond timer resolution.",
      icon: Activity,
    },
    {
      title: "Anti-SSRF & DNS Rebinding Protection",
      description: "Prevents server-side request forgery by validating target IPs against loopback (127.0.0.1), private subnets (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), and cloud metadata endpoints (169.254.169.254).",
      icon: ShieldCheck,
    },
    {
      title: "Smart Incident Lifecycle Management",
      description: "Consecutive failure threshold logic prevents alert spam. Groups outages into single tracked incidents (Investigating -> Identified -> Monitoring -> Resolved) with exact downtime duration.",
      icon: CheckCircle2,
    },
    {
      title: "Instant Telegram Notifications",
      description: "Receive formatted alerts directly to Telegram with zero delay. Encrypted bot tokens at rest, pairing codes, alert cooldowns, and delivery logs.",
      icon: Send,
    },
    {
      title: "Deterministic Website Health Score (0-100)",
      description: "Transparent reliability scoring based on uptime (40%), latency (30%), failure frequency (15%), and incident stability (15%). No blackbox AI hallucinations.",
      icon: BarChart3,
    },
    {
      title: "UptimeX Intelligence (Lightweight AI)",
      description: "Translates technical HTTP 502/504 and connection errors into human-readable explanations, potential causes, and troubleshooting checklists with offline fallbacks.",
      icon: Sparkles,
    },
    {
      title: "Public Status Pages",
      description: "Publish high-trust public status pages (/status/:slug) for your users without exposing internal configurations or monitoring secrets.",
      icon: Share2,
    },
    {
      title: "SSL Certificate Expiration Tracking",
      description: "Automated TLS handshake inspection. Proactive warnings dispatched at 30, 14, 7, and 3 days before certificate expiry.",
      icon: Globe,
    },
    {
      title: "Maintenance Windows",
      description: "Schedule planned maintenance to silence downtime alerts and automatically flag websites as under maintenance.",
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="h-16 border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md px-6 sm:px-12 flex items-center justify-between sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center">
            <Activity className="h-5 w-5 text-zinc-950 stroke-[2.5]" />
          </div>
          <span className="font-bold text-lg text-zinc-100">
            Uptime<span className="text-emerald-400">X</span>
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-xs">Log In</Button>
          </Link>
          <Link href="/register">
            <Button size="sm" className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto py-20 px-6 sm:px-12 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-100">
            Engineered for High-Assurance Uptime
          </h1>
          <p className="text-sm sm:text-base text-zinc-400">
            Every feature in UptimeX is built around deterministic software engineering, background queue scalability, and enterprise-grade security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feat, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800/80 hover:border-zinc-700/80 transition-all space-y-3"
            >
              <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 w-fit">
                <feat.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-100">{feat.title}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{feat.description}</p>
            </div>
          ))}
        </div>

        <div className="p-10 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-zinc-900 to-zinc-900 border border-emerald-500/30 text-center space-y-4">
          <h2 className="text-2xl font-bold text-zinc-100">Ready to monitor your infrastructure?</h2>
          <p className="text-xs text-zinc-400 max-w-xl mx-auto">
            Get started in less than 2 minutes. Free plan includes up to 5 endpoints and Telegram alerts.
          </p>
          <Link href="/register">
            <Button className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-8">
              Create Free Account &rarr;
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
