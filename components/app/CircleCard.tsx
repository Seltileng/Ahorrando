import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import type { CircleSummary } from "@/lib/types";
import { FREQUENCY_LABEL, relativeDueLabel } from "@/lib/format";
import { Amount } from "@/components/ui/Amount";
import { Badge } from "@/components/ui/Badge";

export function CircleCard({ summary }: { summary: CircleSummary }) {
  const { circle, paidCount, lateCount } = summary;
  const statusLabel =
    circle.status === "active" ? "Active" : circle.status === "forming" ? "Forming" : "Completed";

  return (
    <article className="flex h-full flex-col rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft transition-shadow duration-200 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-xl leading-snug text-forest-900">{circle.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">{circle.purpose}</p>
        </div>
        <Badge variant="green" size="sm" className="shrink-0">
          {statusLabel}
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-cream p-3.5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Your share</p>
          <Amount value={circle.contributionAmount} size="sm" className="mt-1" />
          <p className="mt-1 text-[11px] text-ink-muted">{FREQUENCY_LABEL[circle.frequency]}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Cycle</p>
          <p className="mt-0.5 font-display text-2xl leading-none text-forest-900">
            {circle.currentCycle}
            <span className="ml-1 font-sans text-sm font-normal text-ink-muted">of {circle.totalCycles}</span>
          </p>
          <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">
            {paidCount}/{circle.memberCount} paid
            {lateCount > 0 && <span className="font-medium text-red-700"> · {lateCount} late</span>}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
          <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
          {relativeDueLabel(circle.nextContributionDue)}
        </span>
        <Link
          href={`/circles/${circle.id}`}
          className="inline-flex items-center gap-1 rounded-full text-sm font-medium text-forest-800 transition-colors hover:text-forest-600"
          aria-label={`Open ${circle.name}`}
        >
          Open circle
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
