import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-ink/10 bg-paper-dark/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-xs text-sm text-ink-muted">
            A small, honest uptime monitor for the sites you look after.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
          <Link href="/features" className="hover:text-ink">
            Features
          </Link>
          <Link href="/pricing" className="hover:text-ink">
            Pricing
          </Link>
          <Link href="/docs" className="hover:text-ink">
            Docs
          </Link>
          <Link href="/login" className="hover:text-ink">
            Log in
          </Link>
          <Link href="/register" className="hover:text-ink">
            Create account
          </Link>
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-5 pb-8 text-xs text-ink-muted/80 sm:px-8">
        &copy; {new Date().getFullYear()} UptimeX. Checks are just HTTP requests, scores are just
        math.
      </div>
    </footer>
  );
}
