"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  HandCoins,
  Link2,
  SearchX,
  ShieldCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { getCircleDetail, type CircleDetail } from "@/lib/api";
import { useMockQuery } from "@/lib/hooks/useMockQuery";
import {
  FREQUENCY_LABEL,
  formatPercent,
  formatRlusd,
  relativeDueLabel,
  relativeTimeLabel,
} from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/app/PageHeader";
import { PayoutTimeline } from "@/components/app/PayoutTimeline";
import { PaymentTable } from "@/components/app/PaymentTable";
import { TransactionList } from "@/components/app/TransactionList";
import { StatCard } from "@/components/ui/StatCard";
import { Amount } from "@/components/ui/Amount";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton, StatCardSkeleton, TableSkeleton } from "@/components/ui/Skeleton";

export function CircleDetailClient() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : params.id?.[0] ?? "";
  const { data, loading, error, reload } = useMockQuery(
    (opts) => getCircleDetail(id, opts),
    `circle-${id}`,
  );

  if (loading) return <CircleDetailSkeleton />;

  if (error) {
    return (
      <>
        <PageHeader
          backHref="/dashboard"
          backLabel="All circles"
          eyebrow="Circle"
          title="Circle details"
        />
        <ErrorState
          title="We couldn't load this circle"
          description="The demo data didn't come through. Try again, or use the preview menu to switch back to the normal state."
          onRetry={reload}
        />
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageHeader backHref="/dashboard" backLabel="All circles" eyebrow="Circle" title="Circle not found" />
        <EmptyState
          icon={SearchX}
          title="We couldn't find that circle"
          description="The link may be out of date, or this circle isn't part of the demo data. Head back to your dashboard to see the circles you belong to."
          className="py-14"
          action={<ButtonLink href="/dashboard">Back to dashboard</ButtonLink>}
        />
      </>
    );
  }

  return <CircleDetailView data={data} />;
}

function CircleDetailView({ data }: { data: CircleDetail }) {
  const { toast } = useToast();
  const {
    circle,
    timeline,
    transactions,
    potPerCycle,
    netPayoutPerCycle,
    feeAmountPerCycle,
    paidCount,
    pendingCount,
    lateCount,
    collectedThisCycle,
  } = data;

  const nextTurn = timeline.find((turn) => turn.status === "current");
  const invitePath = `/join/${circle.code}`;

  async function copyInvite() {
    const url = `${window.location.origin}${invitePath}`;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(url);
      toast("Invite link copied to clipboard.");
    } catch {
      toast(`Share this link: ${url}`, "info");
    }
  }

  return (
    <div>
      <PageHeader
        backHref="/dashboard"
        backLabel="All circles"
        eyebrow={`Invite code · ${circle.code}`}
        title={circle.name}
        description={
          <span>
            {circle.purpose}{" "}
            <span className="mt-2 flex flex-wrap items-center gap-2">
              <Badge
                variant={circle.status === "active" ? "green" : circle.status === "forming" ? "gold" : "neutral"}
                size="sm"
              >
                {circle.status === "active" ? "Active circle" : circle.status === "forming" ? "Forming · just created" : "Completed"}
              </Badge>
              <Badge variant="neutral" size="sm">
                Cycle {circle.currentCycle} of {circle.totalCycles}
              </Badge>
              <Badge variant="neutral" size="sm">
                {circle.memberCount} members
              </Badge>
            </span>
          </span>
        }
        actions={
          <>
            <Button variant="outline" onClick={copyInvite}>
              <UserPlus className="size-4" aria-hidden="true" />
              Invite members
            </Button>
            <ButtonLink href={`/circles/${circle.id}/loans`}>
              <HandCoins className="size-4" aria-hidden="true" />
              Request an advance
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Contribution"
          icon={Wallet}
          hint={`${FREQUENCY_LABEL[circle.frequency]} · ${relativeDueLabel(circle.nextContributionDue)}`}
        >
          <Amount value={circle.contributionAmount} size="md" />
        </StatCard>

        <StatCard
          label="Pot this cycle"
          icon={Users}
          hint={`Net payout ${formatRlusd(netPayoutPerCycle)} after ${formatPercent(circle.feeRate)} fee (${formatRlusd(feeAmountPerCycle)})`}
        >
          <Amount value={potPerCycle} size="md" />
        </StatCard>

        <StatCard
          label="Reserve buffer"
          icon={ShieldCheck}
          hint={
            <span className="block space-y-1.5">
              <ProgressBar
                value={circle.reserveBuffer}
                max={Math.max(circle.reserveTarget, circle.reserveBuffer)}
                label={`Reserve buffer ${formatRlusd(circle.reserveBuffer)} of ${formatRlusd(circle.reserveTarget)} target`}
                tone="gold"
              />
              <span className="block">
                {formatRlusd(circle.reserveBuffer)} of {formatRlusd(circle.reserveTarget)} target
              </span>
            </span>
          }
        >
          <Amount value={circle.reserveBuffer} size="md" />
        </StatCard>

        <StatCard
          label="Next payout"
          icon={HandCoins}
          hint={
            nextTurn
              ? `To ${nextTurn.memberName} · ${relativeTimeLabel(circle.nextPayoutDate)} · Cycle ${circle.currentCycle}`
              : "No payout scheduled."
          }
        >
          <Amount value={netPayoutPerCycle} size="md" />
        </StatCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-6">
          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="payout-rotation-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="payout-rotation-heading" className="text-xl text-forest-900">
                  Payout rotation
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  One member receives the pot each cycle, in the order agreed when the circle started.
                </p>
              </div>
              <Badge variant="gold" size="md">
                {paidCount} of {circle.memberCount} paid this cycle
              </Badge>
            </div>
            <PayoutTimeline timeline={timeline} />
          </section>

          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="member-payments-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="member-payments-heading" className="text-xl text-forest-900">
                  Member payments
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Cycle {circle.currentCycle} of {circle.totalCycles} ·{" "}
                  {formatRlusd(collectedThisCycle)} of {formatRlusd(potPerCycle)} collected so far
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="green" size="sm">
                  {paidCount} paid
                </Badge>
                <Badge variant="gold" size="sm">
                  {pendingCount} pending
                </Badge>
                <Badge variant="red" size="sm">
                  {lateCount} late
                </Badge>
              </div>
            </div>
            <PaymentTable members={circle.members} />
          </section>

          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="transactions-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="transactions-heading" className="text-xl text-forest-900">
                  Transaction history
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Every movement in and out of the circle. Explorer links are samples on XRPL Testnet.
                </p>
              </div>
              <Badge variant="neutral" size="sm">
                {transactions.length} {transactions.length === 1 ? "entry" : "entries"}
              </Badge>
            </div>
            <div className="mt-5">
              <TransactionList transactions={transactions} showCircleName={false} filterable />
            </div>
          </section>
        </div>

        <aside className="min-w-0 space-y-6">
          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="reserve-heading"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="reserve-heading" className="text-xl text-forest-900">
                Reserve buffer
              </h2>
              <span className="flex size-9 items-center justify-center rounded-2xl bg-gold-50 text-gold-800" aria-hidden="true">
                <ShieldCheck className="size-[18px]" />
              </span>
            </div>
            <Amount value={circle.reserveBuffer} size="lg" className="mt-3" />
            <div className="mt-4 space-y-1.5">
              <ProgressBar
                value={circle.reserveBuffer}
                max={Math.max(circle.reserveTarget, circle.reserveBuffer)}
                label={`Reserve buffer ${formatRlusd(circle.reserveBuffer)} of ${formatRlusd(circle.reserveTarget)} target`}
                tone="gold"
              />
              <div className="flex justify-between text-xs text-ink-muted">
                <span>Current balance</span>
                <span>Target {formatRlusd(circle.reserveTarget)}</span>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              A cushion kept aside from the pot for group-approved emergency advances. Members can request up to half
              of it, and nothing moves without the required approvals.
            </p>
            <ButtonLink href={`/circles/${circle.id}/loans`} variant="outline" fullWidth className="mt-4">
              View advances & vote
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </section>

          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="rules-heading"
          >
            <h2 id="rules-heading" className="text-xl text-forest-900">
              How this circle runs
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Approval rule: {circle.approvalRule.description}
            </p>
            <ul className="mt-4 space-y-3">
              {circle.rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="invite-heading"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="invite-heading" className="text-xl text-forest-900">
                Invite members
              </h2>
              <span className="flex size-9 items-center justify-center rounded-2xl bg-forest-50 text-forest-700" aria-hidden="true">
                <Link2 className="size-[18px]" />
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Share this link with people you trust. They&apos;ll see the terms and payout order before joining.
            </p>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-forest-800/25 bg-cream px-4 py-3">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-muted">Code</span>
              <span className="font-mono text-base font-semibold tracking-[0.18em] text-forest-900">{circle.code}</span>
            </div>
            <p className="mt-2 truncate rounded-lg bg-cream-100 px-3 py-2 font-mono text-[11px] text-ink-muted" title={invitePath}>
              {invitePath}
            </p>
            <Button variant="primary" fullWidth className="mt-4" onClick={copyInvite}>
              <Copy className="size-4" aria-hidden="true" />
              Copy invite link
            </Button>
            <Link
              href={`/join/${circle.code}`}
              className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full text-xs font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-600"
            >
              Preview the invite page
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function CircleDetailSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading circle">
      <span className="sr-only">Loading circle details…</span>
      <div className="mb-8 space-y-3">
        <Skeleton className="h-4 w-24 rounded-full" />
        <Skeleton className="h-3 w-32 rounded-full" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-lg rounded-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
            <Skeleton className="h-6 w-40" />
            <div className="mt-5 space-y-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                  <Skeleton className="h-4 flex-1 rounded-full" />
                  <Skeleton className="h-4 w-24 rounded-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
            <Skeleton className="h-6 w-44" />
            <div className="mt-5">
              <TableSkeleton rows={5} />
            </div>
          </div>
          <div className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
            <Skeleton className="h-6 w-48" />
            <div className="mt-5">
              <TableSkeleton rows={4} />
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
