import Link from "next/link";
import {
  Activity,
  Globe,
  ShieldCheck,
  Send,
  Sparkles,
  Zap,
  ArrowRight,
  Server,
  Cpu,
  BarChart3,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col selection:bg-emerald-500 selection:text-zinc-950">
      {/* Top Navbar */}
      <header className="h-16 border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md px-6 sm:px-12 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Activity className="h-5 w-5 text-zinc-950 stroke-[2.5]" />
          </div>
          <span className="font-bold text-lg text-zinc-100 tracking-tight">
            Uptime<span className="text-emerald-400">X</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <Link href="/features" className="hover:text-emerald-400 transition-colors">
            Features
          </Link>
          <Link href="/pricing" className="hover:text-emerald-400 transition-colors">
            Pricing
          </Link>
          <Link href="/docs" className="hover:text-emerald-400 transition-colors">
            Documentation
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-xs text-zinc-300 hover:text-white">
              Log In
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm" className="text-xs bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold shadow-md shadow-emerald-500/20">
              Get Started Free
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 sm:px-12 max-w-6xl mx-auto text-center overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-emerald-500/15 via-teal-500/10 to-transparent blur-3xl rounded-full pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-emerald-400 font-mono mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Production-Ready Website Monitoring & Reliability Intelligence
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-100 leading-[1.15] max-w-4xl mx-auto">
          Know when your websites go down <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">before your users do</span>.
        </h1>

        <p className="mt-6 text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          High-frequency HTTP health checks, instant Telegram alerts, automated SSL tracking, and lightweight AI error explanations. Built for developers and agencies who demand deterministic reliability.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/register">
            <Button size="lg" className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-8 shadow-xl shadow-emerald-500/20 gap-2">
              Start Monitoring Now &rarr;
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="border-zinc-800 text-zinc-300 hover:bg-zinc-900">
              Live Interactive Demo
            </Button>
          </Link>
        </div>

        {/* Feature Highlights Pills */}
        <div className="mt-14 pt-10 border-t border-zinc-800/60 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium text-zinc-400 text-left">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>BullMQ + Redis Background Worker</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Anti-SSRF & DNS Guard</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Instant Telegram Notifications</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>AI Error Diagnostic Fallback</span>
          </div>
        </div>
      </section>

      {/* Architecture Showcase */}
      <section className="py-16 px-6 sm:px-12 bg-zinc-900/30 border-y border-zinc-800/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-mono uppercase text-emerald-400 tracking-wider">Engine Architecture</h2>
            <h3 className="text-2xl sm:text-3xl font-bold text-zinc-100 mt-2">
              Engineered with 85-90% Deterministic Code
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 mt-2">
              Monitoring decisions are never offloaded to AI. Every check is executed by our dedicated TypeScript worker with sub-millisecond precision.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-3">
              <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400 w-fit">
                <Globe className="h-6 w-6" />
              </div>
              <h4 className="text-base font-semibold text-zinc-100">SSRF & DNS Guard</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Revalidates DNS on every check and drops any targets attempting to resolve to 127.0.0.1, private RFC-1918 subnets, or cloud metadata endpoints.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-3">
              <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400 w-fit">
                <Send className="h-6 w-6" />
              </div>
              <h4 className="text-base font-semibold text-zinc-100">Telegram Bot Webhook</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Direct integration with Telegram Bot API with encrypted bot tokens at rest, alert cooldowns, and deduplication to prevent notification flooding.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-zinc-950/70 border border-zinc-800/80 space-y-3">
              <div className="p-3 rounded-lg bg-teal-500/10 text-teal-400 w-fit">
                <Sparkles className="h-6 w-6" />
              </div>
              <h4 className="text-base font-semibold text-zinc-100">UptimeX Intelligence</h4>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Lightweight AI translates HTTP 502, timeouts, and network errors into plain-English root causes and troubleshooting checklists with offline fallbacks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-zinc-800/80 py-8 px-6 sm:px-12 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-zinc-300">UptimeX</span> &bull; Website Monitoring & Reliability Intelligence Platform
          </div>
          <div className="flex items-center gap-6 font-mono text-[11px]">
            <Link href="/docs" className="hover:text-zinc-300">Docs</Link>
            <Link href="/features" className="hover:text-zinc-300">Features</Link>
            <Link href="/pricing" className="hover:text-zinc-300">Pricing</Link>
            <Link href="/login" className="hover:text-zinc-300">Log In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
