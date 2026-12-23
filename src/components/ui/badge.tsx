import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-zinc-800 text-zinc-100",
        secondary: "border-transparent bg-zinc-700 text-zinc-200",
        destructive: "border-red-900/50 bg-red-500/15 text-red-300",
        outline: "text-zinc-300 border-zinc-700",
        success: "border-emerald-700/60 bg-emerald-500/15 text-emerald-300",
        warning: "border-amber-700/60 bg-amber-500/15 text-amber-300",
        info: "border-sky-800/60 bg-sky-500/15 text-sky-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
