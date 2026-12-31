import type { Frequency } from "./types";

/**
 * Sample conversion rate used across the demo. A real API would supply a
 * live rate; everything in the UI is labelled as a sample rate.
 */
export const SAMPLE_NGN_PER_RLUSD = 1600;

export const SAMPLE_RATE_LABEL = `Sample rate: 1 RLUSD ≈ ₦${SAMPLE_NGN_PER_RLUSD.toLocaleString("en-NG")}`;

const rlusdFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  maximumFractionDigits: 0,
});

export function formatRlusd(amount: number): string {
  return `${rlusdFormatter.format(amount)} RLUSD`;
}

export function formatRlusdNumber(amount: number): string {
  return rlusdFormatter.format(amount);
}

export function nairaEstimate(amount: number, rate = SAMPLE_NGN_PER_RLUSD): number {
  return Math.round(amount * rate);
}

export function formatNaira(amount: number, rate = SAMPLE_NGN_PER_RLUSD): string {
  return `₦${nairaFormatter.format(nairaEstimate(amount, rate))}`;
}

export function roundMoneyForDisplay(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatPercent(rate: number, maxDecimals = 2): string {
  return `${(rate * 100).toLocaleString("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: maxDecimals,
  })}%`;
}

export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Whole-day difference from now; negative = past, positive = future. */
export function daysFromNow(iso: string): number {
  const target = new Date(iso);
  const now = new Date();
  const a = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const b = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((a - b) / 86_400_000);
}

export function relativeDueLabel(iso: string): string {
  const days = daysFromNow(iso);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days > 1) return `Due in ${days} days`;
  if (days === -1) return "1 day overdue";
  return `${Math.abs(days)} days overdue`;
}

export function relativeTimeLabel(iso: string): string {
  const days = daysFromNow(iso);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)} days ago`;
}

export function shortHash(hash: string): string {
  if (hash.length <= 16) return hash;
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  weekly: "Weekly",
  biweekly: "Every 2 weeks",
  monthly: "Monthly",
};

export const FREQUENCY_SHORT: Record<Frequency, string> = {
  weekly: "week",
  biweekly: "2 weeks",
  monthly: "month",
};

export const FREQUENCY_DAYS: Record<Frequency, number> = {
  weekly: 7,
  biweekly: 14,
  monthly: 30,
};

export function frequencySuffix(frequency: Frequency): string {
  return `/${FREQUENCY_SHORT[frequency].replace("2 weeks", "2 wks").replace("week", "wk").replace("month", "mo")}`;
}

export function formatSignedRlusd(amount: number, direction: "in" | "out"): string {
  return `${direction === "in" ? "+" : "−"}${formatRlusd(amount)}`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
