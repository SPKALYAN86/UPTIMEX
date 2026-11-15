"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Activity, Lock, Mail, AlertCircle, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmail("developer@uptimex.dev");
    setPassword("UptimeX2026!");
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 selection:bg-emerald-500 selection:text-zinc-950">
      <Link href="/" className="flex items-center gap-2.5 mb-8">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Activity className="h-5 w-5 text-zinc-950 stroke-[2.5]" />
        </div>
        <span className="font-bold text-xl text-zinc-100 tracking-tight">
          Uptime<span className="text-emerald-400">X</span>
        </span>
      </Link>

      <Card className="w-full max-w-md bg-zinc-900/60 border-zinc-800/80 backdrop-blur-xl">
        <form onSubmit={handleSubmit}>
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold text-center">Log In to UptimeX</CardTitle>
            <CardDescription className="text-xs text-center text-zinc-400">
              Enter your credentials to access your monitoring dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs">Email Address</Label>
              <div className="relative">
                <Mail className="h-4 w-4 absolute left-3 top-3 text-zinc-500" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs">Password</Label>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 absolute left-3 top-3 text-zinc-500" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs h-10"
            >
              {loading ? "Authenticating..." : "Sign In &rarr;"}
            </Button>

            {/* Quick Fill Button */}
            <button
              type="button"
              onClick={handleDemoFill}
              className="w-full py-2 px-3 rounded-lg bg-zinc-950/70 border border-zinc-800 text-[11px] text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-3 w-3 text-emerald-400" />
              Demo Credentials: <b>developer@uptimex.dev</b>
            </button>
          </CardContent>
          <CardFooter className="flex flex-col space-y-2 border-t border-zinc-800/60 p-4 text-center">
            <p className="text-xs text-zinc-400">
              Don't have an account yet?{" "}
              <Link href="/register" className="text-emerald-400 hover:underline font-semibold">
                Register for Free
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
