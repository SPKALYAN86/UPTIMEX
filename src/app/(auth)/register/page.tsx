"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, User, AlertCircle } from "lucide-react";
import { Logo } from "@/components/logo";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-ink/15 bg-white/70 pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted/60 transition-colors focus:border-clay-500/60 focus:outline-none focus:ring-2 focus:ring-clay-500/20";

  return (
    <div className="grain relative flex min-h-screen flex-col items-center justify-center bg-paper p-4 text-ink">
      <div className="pointer-events-none absolute inset-0 paper-lines opacity-60" />
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-2xl border border-ink/10 bg-paper-light p-7 shadow-[0_24px_60px_-36px_rgba(28,25,23,0.4)] sm:p-8">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-medium tracking-tight">
              Let&rsquo;s keep an eye on things.
            </h1>
            <p className="mt-1.5 text-sm text-ink-soft">
              Free for up to 5 sites, with Telegram alerts included.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-900/20 bg-red-500/10 p-3 text-xs text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="name" className="text-xs font-medium text-ink-soft">
                Your name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
                <input
                  id="name"
                  placeholder="Alex Rivera"
                  className={inputClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-xs font-medium text-ink-soft">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className={inputClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-xs font-medium text-ink-soft">
                Password <span className="font-normal text-ink-muted">(at least 8 characters)</span>
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-muted" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className={inputClass}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-10 w-full rounded-lg bg-clay-600 text-sm font-semibold text-paper-light transition-colors hover:bg-clay-700 disabled:opacity-60"
            >
              {loading ? "Creating your account..." : "Create account"}
            </button>
          </form>

          <div className="mt-6 border-t border-ink/10 pt-5 text-center text-sm text-ink-soft">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-clay-700 underline decoration-clay-300 underline-offset-4 hover:text-clay-800"
            >
              Sign in
            </Link>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-ink-muted">
          <Link href="/" className="hover:text-ink">
            &larr; Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
