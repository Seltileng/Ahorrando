import { cn } from "@/lib/utils";

const tones = {
  forest: "bg-forest-700",
  gold: "bg-gold-400",
  red: "bg-red-600",
};

interface ProgressBarProps {
  value: number;
  max?: number;
  label: string;
  tone?: keyof typeof tones;
  className?: string;
  /** Override the track colour, e.g. for use on dark cards. */
  trackClassName?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  tone = "forest",
  className,
  trackClassName = "bg-forest-900/8",
}: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max);
  const percent = max > 0 ? (clamped / max) * 100 : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      className={cn("h-2 w-full overflow-hidden rounded-full", trackClassName, className)}
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-500 ease-out", tones[tone])}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
