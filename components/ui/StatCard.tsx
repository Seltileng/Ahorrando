import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  icon?: LucideIcon;
  children: ReactNode;
  hint?: ReactNode;
  className?: string;
  tone?: "light" | "forest" | "gold";
}

export function StatCard({ label, icon: Icon, children, hint, className, tone = "light" }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border p-5 shadow-soft",
        tone === "light" && "border-forest-900/8 bg-white",
        tone === "forest" && "border-forest-700/40 bg-forest-800 text-cream",
        tone === "gold" && "border-gold-500/30 bg-gold-50",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p
          className={cn(
            "text-[11px] font-semibold uppercase tracking-[0.13em]",
            tone === "forest" ? "text-cream/65" : "text-ink-muted",
          )}
        >
          {label}
        </p>
        {Icon && (
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-2xl",
              tone === "forest"
                ? "bg-cream/10 text-gold-300"
                : tone === "gold"
                  ? "bg-gold-100 text-gold-800"
                  : "bg-cream-100 text-forest-700",
            )}
            aria-hidden="true"
          >
            <Icon className="size-[18px]" />
          </span>
        )}
      </div>
      <div className="mt-3">{children}</div>
      {hint && (
        <div
          className={cn(
            "mt-2 text-xs leading-relaxed",
            tone === "forest" ? "text-cream/65" : "text-ink-muted",
          )}
        >
          {hint}
        </div>
      )}
    </div>
  );
}
