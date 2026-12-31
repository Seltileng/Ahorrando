import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "green" | "gold" | "neutral" | "red" | "amber" | "on-dark" | "gold-solid";

const variants: Record<BadgeVariant, string> = {
  green: "border-forest-800/12 bg-forest-50 text-forest-800",
  gold: "border-gold-500/25 bg-gold-50 text-gold-800",
  neutral: "border-forest-900/10 bg-cream-100 text-ink-soft",
  red: "border-red-200 bg-red-50 text-red-800",
  amber: "border-amber-300/60 bg-amber-50 text-amber-900",
  "on-dark": "border-cream/15 bg-cream/10 text-cream",
  "gold-solid": "border-gold-500/40 bg-gold-300 text-forest-900",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: "sm" | "md";
}

export function Badge({ variant = "neutral", size = "md", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
