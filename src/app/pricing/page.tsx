import Link from "next/link";
import { Activity, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PricingPage() {
  const tiers = [
    {
      name: "Developer Free",
      price: "$0",
      description: "Ideal for individual developers, side projects, and personal websites.",
      features: [
        "Up to 5 monitored websites",
        "5-minute monitoring interval",
        "SSRF & DNS rebinding guard",
        "Instant Telegram alerts",
        "SSL certificate tracking",
        "1 Public Status Page",
        "UptimeX Intelligence explanations",
        "24-hour analytics telemetry",
      ],
      cta: "Get Started Free",
      href: "/register",
      highlighted: false,
    },
    {
      name: "Pro Engineer",
      price: "$19",
      period: "/month",
      description: "For freelance developers, startups, and production client applications.",
      features: [
        "Up to 30 monitored websites",
        "1-minute high-frequency checks",
        "SSRF & DNS rebinding guard",
        "Instant Telegram alerts & cooldowns",
        "SSL certificate tracking (30, 14, 7, 3d)",
        "Unlimited Public Status Pages",
        "Scheduled Maintenance Windows",
        "Priority UptimeX Intelligence diagnostics",
        "30-day analytics & percentiles (P50/P95/P99)",
      ],
      cta: "Start 14-Day Trial",
      href: "/register",
      highlighted: true,
    },
    {
      name: "Agency / Enterprise",
      price: "$49",
      period: "/month",
      description: "For agencies and businesses monitoring mission-critical web applications.",
      features: [
        "Unlimited monitored websites",
        "30-second sub-minute checks",
        "Multi-region worker nodes",
        "Custom domain status pages",
        "Automated PDF incident reports",
        "Telegram group & webhook integrations",
        "Dedicated BullMQ queue isolation",
        "99.99% Monitoring SLA guarantee",
      ],
      cta: "Contact Enterprise",
      href: "/register",
      highlighted: false,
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
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-100">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm sm:text-base text-zinc-400">
            Start for free, scale when your endpoints demand tighter intervals and advanced SLA tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={`flex flex-col relative ${
                tier.highlighted
                  ? "bg-zinc-900 border-emerald-500/50 shadow-2xl shadow-emerald-500/10"
                  : "bg-zinc-900/50 border-zinc-800/80"
              }`}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="success" className="px-3 py-1 text-xs">
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-lg font-bold">{tier.name}</CardTitle>
                <CardDescription className="text-xs text-zinc-400 mt-1">
                  {tier.description}
                </CardDescription>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold font-mono text-zinc-100">{tier.price}</span>
                  {tier.period && <span className="text-xs text-zinc-500">{tier.period}</span>}
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-3 pt-2">
                <span className="text-[11px] font-mono uppercase text-zinc-500 block">Features Included</span>
                <ul className="space-y-2.5 text-xs text-zinc-300">
                  {tier.features.map((feat, i) => (
                    <li key={i} className="flex items-center gap-2.5">
                      <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="pt-6 border-t border-zinc-800/60">
                <Link href={tier.href} className="w-full">
                  <Button
                    className={`w-full font-bold text-xs ${
                      tier.highlighted
                        ? "bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
                        : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
                    }`}
                  >
                    {tier.cta} &rarr;
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
