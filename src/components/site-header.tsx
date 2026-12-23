import Link from "next/link";
import { Logo } from "@/components/logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Logo />

        <nav className="hidden items-center gap-7 text-sm text-ink-soft md:flex">
          <Link href="/features" className="transition-colors hover:text-clay-700">
            Features
          </Link>
          <Link href="/pricing" className="transition-colors hover:text-clay-700">
            Pricing
          </Link>
          <Link href="/docs" className="transition-colors hover:text-clay-700">
            Docs
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-clay-700"
          >
            Start free
          </Link>
        </div>
      </div>
    </header>
  );
}
