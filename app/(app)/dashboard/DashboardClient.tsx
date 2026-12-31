"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, HandCoins, PiggyBank, Plus, Wallet } from "lucide-react";
import { getDashboard } from "@/lib/api";
import { useMockQuery } from "@/lib/hooks/useMockQuery";
import { relativeDueLabel, relativeTimeLabel } from "@/lib/format";
import { PageHeader } from "@/components/app/PageHeader";
import { CircleCard } from "@/components/app/CircleCard";
import { AlertList } from "@/components/app/AlertList";
import { TransactionList } from "@/components/app/TransactionList";
import { StatCard } from "@/components/ui/StatCard";
import { Amount } from "@/components/ui/Amount";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton, StatCardSkeleton } from "@/components/ui/Skeleton";

export function DashboardClient() {
  const { data, loading, error, reload } = useMockQuery((opts) => getDashboard(opts), "dashboard");
  const [dismissed, setDismissed] = useState<string[]>([]);

  if (loading) return <DashboardSkeleton />;

  if (error || !data) {
    return (
      <>
        <PageHeader eyebrow="Overview" title="Welcome back, Amara." />
        <ErrorState
          title="We couldn't load your dashboard"
          description="The demo data didn't come through. Try again, or use the preview menu to switch back to the normal state."
          onRetry={reload}
        />
      </>
    );
  }

  const { user, summaries, totalSaved, nextContribution, nextPayout, alerts, recentActivity } = data;
  const visibleAlerts = alerts.filter((alert) => !dismissed.includes(alert.id));

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back, ${user.firstName}.`}
        description="Here's where your circles stand today. Contributions and payouts are in RLUSD; Naira values are estimates at a sample rate."
        actions={
          <ButtonLink href="/circles/new">
            <Plus className="size-4" aria-hidden="true" />
            Start a circle
          </ButtonLink>
        }
      />

      {summaries.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="No circles yet"
          description="Start a circle, set the contribution and frequency, then share one link with 5–20 people you trust."
          className="py-14"
          action={
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="/circles/new">
                <Plus className="size-4" aria-hidden="true" />
                Start a circle
              </ButtonLink>
              <Link
                href="/#how-it-works"
                className="rounded-full px-3 py-1 text-sm font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-600"
              >
                See how circles work
              </Link>
            </div>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total saved"
              icon={Wallet}
              hint={`Your contributions across ${summaries.length} circles`}
            >
              <Amount value={totalSaved} size="lg" />
            </StatCard>

            <StatCard
              label="Next contribution due"
              icon={CalendarClock}
              hint={
                nextContribution ? (
                  <>
                    {relativeDueLabel(nextContribution.dueDate)} ·{" "}
                    <Link
                      href={`/circles/${nextContribution.circleId}`}
                      className="font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-2"
                    >
                      {nextContribution.circleName}
                    </Link>
                  </>
                ) : (
                  "Nothing due right now."
                )
              }
            >
              {nextContribution ? (
                <Amount value={nextContribution.amount} size="lg" />
              ) : (
                <p className="font-display text-3xl text-forest-900">—</p>
              )}
            </StatCard>

            <StatCard
              label="Next payout to you"
              icon={HandCoins}
              hint={
                nextPayout ? (
                  <>
                    {relativeTimeLabel(nextPayout.date)} ·{" "}
                    <Link
                      href={`/circles/${nextPayout.circleId}`}
                      className="font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-2"
                    >
                      {nextPayout.circleName}
                    </Link>{" "}
                    · net of fees
                  </>
                ) : (
                  "No payout scheduled yet."
                )
              }
            >
              {nextPayout ? (
                <Amount value={nextPayout.netAmount} size="lg" />
              ) : (
                <p className="font-display text-3xl text-forest-900">—</p>
              )}
            </StatCard>
          </div>

          <section className="mt-9" aria-labelledby="my-circles-heading">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="my-circles-heading" className="text-2xl text-forest-900">
                My circles
              </h2>
              <span className="text-sm text-ink-muted">
                {summaries.length} {summaries.length === 1 ? "circle" : "circles"}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {summaries.map((summary) => (
                <CircleCard key={summary.circle.id} summary={summary} />
              ))}
            </div>
          </section>

          <div className="mt-9 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <AlertList
              alerts={visibleAlerts}
              onDismiss={(id) => setDismissed((current) => [...current, id])}
            />

            <section
              className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
              aria-labelledby="activity-heading"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="activity-heading" className="text-xl text-forest-900">
                  Recent activity
                </h2>
                <Link
                  href="/profile"
                  className="rounded-full text-xs font-medium text-forest-800 transition-colors hover:text-forest-600"
                >
                  Repayment history
                </Link>
              </div>
              <div className="mt-5">
                <TransactionList
                  transactions={recentActivity}
                  emptyTitle="No activity yet"
                  emptyDescription="Your contributions and advance repayments will show up here."
                />
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading dashboard">
      <span className="sr-only">Loading your dashboard…</span>
      <div className="mb-8 space-y-3">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-4 w-full max-w-md rounded-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="mt-9 mb-4 flex items-center justify-between">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-4 w-16 rounded-full" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-60 rounded-3xl" />
        ))}
      </div>
      <div className="mt-9 grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-3xl" />
        <Skeleton className="h-72 rounded-3xl" />
      </div>
    </div>
  );
}
