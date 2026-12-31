import { Info } from "lucide-react";
import {
  SAMPLE_NGN_PER_RLUSD,
  formatNaira,
  formatRlusd,
  formatRlusdNumber,
} from "@/lib/format";
import { cn } from "@/lib/utils";

type AmountSize = "sm" | "md" | "lg" | "xl";

const valueSizes: Record<AmountSize, string> = {
  sm: "font-sans text-sm font-semibold",
  md: "font-display text-xl font-semibold",
  lg: "font-display text-3xl font-semibold",
  xl: "font-display text-3xl font-semibold sm:text-4xl",
};

const nairaSizes: Record<AmountSize, string> = {
  sm: "text-[10px]",
  md: "text-[11px]",
  lg: "text-xs",
  xl: "text-sm",
};

interface AmountProps {
  value: number;
  size?: AmountSize;
  showNaira?: boolean;
  sign?: "in" | "out";
  tone?: "light" | "dark";
  align?: "left" | "right";
  className?: string;
}

/**
 * Shows an RLUSD amount with its estimated Naira value, always marked as a
 * sample rate so nobody mistakes it for a live quote.
 */
export function Amount({
  value,
  size = "md",
  showNaira = true,
  sign,
  tone = "light",
  align = "left",
  className,
}: AmountProps) {
  return (
    <span
      className={cn("inline-flex min-w-0 flex-col gap-0.5", align === "right" && "items-end text-right", className)}
    >
      <span
        className={cn(
          "whitespace-nowrap tracking-tight tabular-nums",
          valueSizes[size],
          tone === "dark"
            ? "text-cream"
            : sign === "in"
              ? "text-forest-700"
              : "text-ink",
        )}
        aria-label={`${sign === "in" ? "plus " : sign === "out" ? "minus " : ""}${formatRlusd(value)}`}
      >
        {sign && <span aria-hidden="true">{sign === "in" ? "+" : "−"}</span>}
        {formatRlusdNumber(value)}
        <span className={cn("ml-1 font-sans font-medium", size === "sm" ? "text-[11px]" : "text-[0.62em] tracking-normal")}>
          RLUSD
        </span>
      </span>
      {showNaira && (
        <span
          className={cn(
            "whitespace-nowrap leading-tight tabular-nums",
            nairaSizes[size],
            tone === "dark" ? "text-cream/60" : "text-ink-muted",
          )}
        >
          ≈ {formatNaira(value)} <span className="opacity-80">· sample rate</span>
        </span>
      )}
    </span>
  );
}

export function SampleRateNote({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-1.5 text-xs leading-relaxed",
        tone === "dark" ? "text-cream/60" : "text-ink-muted",
        className,
      )}
    >
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>
        Naira values are estimates at a sample rate of ₦{SAMPLE_NGN_PER_RLUSD.toLocaleString("en-NG")} per 1 RLUSD.
      </span>
    </p>
  );
}
