import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  tone?: "light" | "dark";
  className?: string;
  showWordmark?: boolean;
}

export function Logo({
  href = "/",
  tone = "light",
  className,
  showWordmark = true,
}: LogoProps) {
  const onLight = tone === "light";

  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span
        className={cn(
          "h-9 w-9 rounded-[10px] flex items-center justify-center transition-transform group-hover:-rotate-3",
          onLight ? "bg-ink text-paper" : "bg-clay-500 text-ink"
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M3 12.5h4l2.2-6 4.1 11 2.3-5h5.4"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={cn(
            "font-display text-xl font-semibold tracking-tight leading-none",
            onLight ? "text-ink" : "text-zinc-100"
          )}
        >
          Uptime<span className={onLight ? "text-clay-600" : "text-clay-400"}>X</span>
        </span>
      )}
    </Link>
  );
}
