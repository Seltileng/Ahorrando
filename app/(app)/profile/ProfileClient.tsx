"use client";

import {
  Award,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Flame,
  ReceiptText,
  Trophy,
} from "lucide-react";
import { getProfile } from "@/lib/api";
import { useMockQuery } from "@/lib/hooks/useMockQuery";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/app/PageHeader";
import { RepaymentChart } from "@/components/app/RepaymentChart";
import { RepaymentTable } from "@/components/app/RepaymentTable";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton, StatCardSkeleton } from "@/components/ui/Skeleton";
import { SampleRateNote } from "@/components/ui/Amount";

export function ProfileClient() {
  const { data, loading, error, reload } = useMockQuery((opts) => getProfile(opts), "profile");

  if (loading) return <ProfileSkeleton />;

  if (error || !data) {
    return (
      <>
        <PageHeader eyebrow="My profile" title="Your savings record" />
        <ErrorState
          title="We couldn't load your profile"
          description="The demo data didn't come through. Try again, or use the preview menu to switch back to the normal state."
          onRetry={reload}
        />
      </>
    );
  }

  const { user, reputation } = data;
  const { score, maxScore, tier, onTimePayments, latePayments, circlesCompleted, currentStreak } = reputation;
  const hasRecord = onTimePayments + latePayments > 0;

  return (
    <div>
      <PageHeader
        eyebrow="My profile"
        title={user.name}
        description={
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span>{user.email}</span>
            <span className="text-ink-muted/50" aria-hidden="true">
              ·
            </span>
            <span>
              Member since{" "}
              {formatDate(user.memberSince, { month: "long", year: "numeric" })}
            </span>
          </span>
        }
        actions={
          <Badge variant="green" size="md">
            <CalendarCheck2 className="size-3.5" aria-hidden="true" />
            {currentStreak > 0
              ? `${currentStreak} on-time in a row`
              : "New savings record"}
          </Badge>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-labelledby="reputation-heading"
          className="rounded-3xl border border-forest-700/40 bg-forest-800 p-5 text-cream shadow-soft sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2
              id="reputation-heading"
              className="text-[11px] font-semibold uppercase tracking-[0.13em] text-cream/65"
            >
              Reputation score
            </h2>
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-cream/10 text-gold-300"
              aria-hidden="true"
            >
              <Award className="size-[18px]" />
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-end gap-x-2 gap-y-1">
            <p className="font-display text-5xl font-semibold leading-none tracking-tight text-cream tabular-nums">
              {score}
            </p>
            <p className="pb-1 text-lg text-cream/55">/ {maxScore}</p>
          </div>

          <Badge variant="gold-solid" size="sm" className="mt-3.5">
            {tier}
          </Badge>

          <ProgressBar
            value={score}
            max={maxScore}
            tone="gold"
            trackClassName="bg-cream/15"
            label={`Reputation score ${score} of ${maxScore}`}
            className="mt-5 h-2.5"
          />
          <div className="mt-1.5 flex justify-between text-[11px] text-cream/45">
            <span>0</span>
            <span>{maxScore}</span>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-cream/65">
            {hasRecord
              ? "Built from your contribution record across circles. Paying on time and finishing circles raises your score; late payments lower it gently and can be repaired."
              : "Make your first on-time contribution to start building your score. Every contribution you pay on time adds to it."}
          </p>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          <StatCard
            label="On-time payments"
            icon={CheckCircle2}
            hint="Contributions paid on or before the due date in the last 12 months."
          >
            <p className="font-display text-3xl font-semibold leading-none text-forest-900 tabular-nums">
              {onTimePayments}
            </p>
          </StatCard>

          <StatCard
            label="Late payments"
            icon={Clock}
            hint="In the last 12 months. Paying on time from here repairs your record."
          >
            <p className="font-display text-3xl font-semibold leading-none text-forest-900 tabular-nums">
              {latePayments}
            </p>
          </StatCard>

          <StatCard
            label="Circles completed"
            icon={Trophy}
            hint="Circles you have seen through to the final cycle."
          >
            <p className="font-display text-3xl font-semibold leading-none text-forest-900 tabular-nums">
              {circlesCompleted}
            </p>
          </StatCard>

          <StatCard
            label="Current streak"
            icon={Flame}
            hint="Contributions paid on time in a row across your circles."
          >
            <p className="flex items-baseline gap-1.5 font-display text-3xl font-semibold leading-none text-forest-900 tabular-nums">
              {currentStreak}
              <span className="font-sans text-sm font-normal text-ink-muted">in a row</span>
            </p>
          </StatCard>
        </div>
      </div>

      <section
        aria-labelledby="repayment-history-heading"
        className="mt-6 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="repayment-history-heading" className="text-xl text-forest-900">
              Repayment history
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Contributions paid on time versus late, month by month over the last 12 months.
            </p>
          </div>
          <Badge variant="neutral" size="sm">
            Last 12 months
          </Badge>
        </div>
        <div className="mt-5">
          <RepaymentChart data={reputation.history} />
        </div>
      </section>

      <section
        aria-labelledby="recent-repayments-heading"
        className="mt-6 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="recent-repayments-heading" className="flex items-center gap-2 text-xl text-forest-900">
              <ReceiptText className="size-[18px] text-forest-600" aria-hidden="true" />
              Recent repayments
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Your latest contributions across circles. Receipt links are samples on the XRPL Testnet explorer.
            </p>
          </div>
          {reputation.recentRepayments.length > 0 && (
            <Badge variant="neutral" size="sm">
              {reputation.recentRepayments.length} latest
            </Badge>
          )}
        </div>

        {reputation.recentRepayments.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="No repayments yet"
            description="Once you make your first contribution, it will show up here with a receipt link."
            className="mt-5 border-forest-900/10 bg-cream/60 py-10"
          />
        ) : (
          <RepaymentTable records={reputation.recentRepayments} />
        )}
        <SampleRateNote className="mt-5 border-t border-forest-900/8 pt-4" />
      </section>
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading profile">
      <span className="sr-only">Loading your profile…</span>
      <div className="mb-8 space-y-3">
        <Skeleton className="h-3 w-24 rounded-full" />
        <Skeleton className="h-10 w-56 max-w-full" />
        <Skeleton className="h-4 w-full max-w-md rounded-full" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-64 rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
      <div className="mt-6 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="mt-2 h-4 w-72 max-w-full rounded-full" />
        <Skeleton className="mt-6 h-64 w-full" />
      </div>
      <div className="mt-6 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
        <Skeleton className="h-6 w-48" />
        <div className="mt-5 space-y-3.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="h-4 flex-1 rounded-full" />
              <Skeleton className="hidden h-4 w-24 rounded-full sm:block" />
              <Skeleton className="h-4 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
