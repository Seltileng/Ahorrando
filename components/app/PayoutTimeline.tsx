import { Check, CalendarClock } from "lucide-react";
import type { PayoutTurn } from "@/lib/types";
import { formatDate, relativeTimeLabel } from "@/lib/format";
import { Amount } from "@/components/ui/Amount";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/States";
import { cn } from "@/lib/utils";

export function PayoutTimeline({ timeline }: { timeline: PayoutTurn[] }) {
  if (timeline.length === 0) {
    return (
      <EmptyState
        icon={CalendarClock}
        title="No payout schedule yet"
        description="Once the circle starts and contributions begin, the payout rotation will appear here."
        className="border-forest-900/10 bg-cream/60 py-10"
      />
    );
  }

  return (
    <ol className="mt-5">
      {timeline.map((turn, index) => {
        const isLast = index === timeline.length - 1;
        const paid = turn.status === "paid";
        const current = turn.status === "current";
        return (
          <li key={turn.memberId} className="relative flex gap-4 pb-5 last:pb-0">
            {!isLast && (
              <span
                className="absolute left-[17px] top-9 h-[calc(100%-2rem)] w-px bg-forest-900/10"
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                paid && "border-forest-700 bg-forest-700 text-cream",
                current && "border-gold-500 bg-gold-400 text-forest-950 ring-4 ring-gold-400/20",
                turn.status === "upcoming" && "border-forest-900/15 bg-cream text-ink-muted",
              )}
              aria-hidden="true"
            >
              {paid ? <Check className="size-4" strokeWidth={2.5} /> : turn.position}
            </span>

            <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-4 gap-y-1.5 pt-0.5">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-sm font-medium leading-snug text-forest-900">
                  {turn.memberName}
                  {turn.isCurrentUser && (
                    <Badge variant="gold" size="sm">
                      You
                    </Badge>
                  )}
                  {current && (
                    <Badge variant="gold-solid" size="sm">
                      Next payout
                    </Badge>
                  )}
                  <span className="sr-only">
                    {paid ? " — paid" : current ? " — next payout" : " — upcoming"}
                  </span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {paid ? "Paid out" : "Scheduled"} {formatDate(turn.date)}
                  {current ? ` · ${relativeTimeLabel(turn.date)}` : ""} · Turn {turn.position} of {timeline.length}
                </p>
              </div>
              <Amount value={turn.amount} size="sm" align="right" />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
