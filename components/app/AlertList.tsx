import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CalendarClock,
  HandCoins,
  Info,
  PartyPopper,
  type LucideIcon,
} from "lucide-react";
import type { Alert, AlertTone } from "@/lib/types";
import { relativeTimeLabel } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

const TONE: Record<AlertTone, { icon: LucideIcon; box: string }> = {
  due: { icon: CalendarClock, box: "bg-gold-50 text-gold-800" },
  late: { icon: AlertCircle, box: "bg-red-50 text-red-700" },
  loan: { icon: HandCoins, box: "bg-forest-50 text-forest-700" },
  payout: { icon: PartyPopper, box: "bg-gold-50 text-gold-800" },
  info: { icon: Info, box: "bg-cream-100 text-forest-700" },
};

export function AlertList({
  alerts,
  onDismiss,
}: {
  alerts: Alert[];
  /** Optional dismiss handler; when provided each alert gets a dismiss button. */
  onDismiss?: (id: string) => void;
}) {
  return (
    <section
      className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
      aria-labelledby="alerts-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="alerts-heading" className="flex items-center gap-2 text-xl text-forest-900">
          <Bell className="size-[18px] text-forest-600" aria-hidden="true" />
          Alerts
        </h2>
        <Badge variant={alerts.length > 0 ? "gold" : "neutral"} size="sm">
          {alerts.length} {alerts.length === 1 ? "alert" : "alerts"}
        </Badge>
      </div>

      {alerts.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-cream px-4 py-6 text-center text-sm text-ink-muted">
          You&apos;re all caught up. New alerts about contributions, payouts and votes will show up here.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-forest-900/8">
          {alerts.map((alert) => {
            const tone = TONE[alert.tone];
            const Icon = tone.icon;
            return (
              <li key={alert.id} className="flex items-start gap-3 py-4 first:pt-1 last:pb-1">
                <span
                  className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", tone.box)}
                  aria-hidden="true"
                >
                  <Icon className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold leading-snug text-forest-900">{alert.title}</p>
                    <span className="shrink-0 whitespace-nowrap text-[11px] text-ink-muted">
                      {relativeTimeLabel(alert.date)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{alert.message}</p>
                  <div className="mt-2 flex items-center gap-3">
                    {alert.href && (
                      <Link
                        href={alert.href}
                        className="inline-flex items-center gap-1 rounded-full text-sm font-medium text-forest-800 transition-colors hover:text-forest-600"
                      >
                        {alert.linkLabel ?? "Open"}
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                    {onDismiss && (
                      <button
                        type="button"
                        onClick={() => onDismiss(alert.id)}
                        className="rounded-full text-xs font-medium text-ink-muted transition-colors hover:text-forest-800"
                        aria-label={`Dismiss alert: ${alert.title}`}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
