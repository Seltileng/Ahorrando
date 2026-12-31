"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  HandCoins,
  Link2Off,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { acceptInvite, getCircleForInvite, type JoinCircleView } from "@/lib/api";
import { useMockQuery } from "@/lib/hooks/useMockQuery";
import {
  FREQUENCY_LABEL,
  formatDate,
  formatPercent,
  formatRlusd,
  relativeDueLabel,
} from "@/lib/format";
import { PageHeader } from "@/components/app/PageHeader";
import { PayoutTimeline } from "@/components/app/PayoutTimeline";
import { Amount, SampleRateNote } from "@/components/ui/Amount";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

export function JoinClient() {
  const params = useParams<{ code: string }>();
  const code = typeof params.code === "string" ? params.code : params.code?.[0] ?? "";
  const { toast } = useToast();

  const { data, loading, error, reload } = useMockQuery(
    (opts) => getCircleForInvite(code, opts),
    `join-${code}`,
  );

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    setJoined(false);
    setConfirmOpen(false);
  }, [code]);

  if (loading) return <JoinSkeleton />;

  if (error) {
    return (
      <>
        <PageHeader eyebrow="Circle invite" title="Join a savings circle" />
        <ErrorState
          title="We couldn't load this invite"
          description="The demo data didn't come through. Try again, or use the preview menu to switch back to the normal state."
          onRetry={reload}
        />
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageHeader eyebrow="Circle invite" title="Join a savings circle" />
        <EmptyState
          icon={Link2Off}
          title="This invite link doesn't match a circle"
          description={`We couldn't find a circle for code ${code || "—"}. Check the link with whoever invited you, or try the sample invite below to see how joining works.`}
          className="py-14"
          action={
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <ButtonLink href="/join/BALOG5">Try a sample invite</ButtonLink>
              <Link
                href="/dashboard"
                className="rounded-full px-3 py-1 text-sm font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-4 hover:text-forest-600"
              >
                Go to dashboard
              </Link>
            </div>
          }
        />
      </>
    );
  }

  const { circle, timeline, potPerCycle, netPayoutPerCycle, feeAmountPerCycle } = data;

  async function handleAccept() {
    setJoining(true);
    try {
      await acceptInvite(code);
      setJoined(true);
      setConfirmOpen(false);
      toast(`You've joined ${circle.name}.`);
    } catch {
      toast("We couldn't accept this invite. Please try again.", "error");
      throw new Error("accept failed");
    } finally {
      setJoining(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow={`Circle invite · ${circle.code}`}
        title={circle.name}
        description={circle.purpose}
        actions={
          <Badge variant="gold" size="md">
            <Users className="size-3.5" aria-hidden="true" />
            {circle.memberCount} members
          </Badge>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0 space-y-6">
          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="terms-heading"
          >
            <h2 id="terms-heading" className="text-xl text-forest-900">
              Circle terms
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Read these before you accept. Everyone in the circle sees the same terms.</p>

            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-cream p-4">
                <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  <HandCoins className="size-3.5" aria-hidden="true" />
                  Contribution
                </dt>
                <dd className="mt-2">
                  <Amount value={circle.contributionAmount} size="md" />
                  <p className="mt-1 text-xs text-ink-muted">{FREQUENCY_LABEL[circle.frequency]}</p>
                </dd>
              </div>

              <div className="rounded-2xl bg-cream p-4">
                <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  <Users className="size-3.5" aria-hidden="true" />
                  Pot each cycle
                </dt>
                <dd className="mt-2">
                  <Amount value={potPerCycle} size="md" />
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    You receive {formatRlusd(netPayoutPerCycle)} after the {formatPercent(circle.feeRate)} payout fee (
                    {formatRlusd(feeAmountPerCycle)}).
                  </p>
                </dd>
              </div>

              <div className="rounded-2xl bg-cream p-4">
                <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  <CalendarClock className="size-3.5" aria-hidden="true" />
                  Next contribution due
                </dt>
                <dd className="mt-2">
                  <p className="font-display text-xl font-semibold text-forest-900">{formatDate(circle.nextContributionDue)}</p>
                  <p className="mt-1 text-xs text-ink-muted">
                    {relativeDueLabel(circle.nextContributionDue)} · Cycle {circle.currentCycle} of {circle.totalCycles}
                  </p>
                </dd>
              </div>

              <div className="rounded-2xl bg-cream p-4">
                <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Emergency advances
                </dt>
                <dd className="mt-2">
                  <p className="font-display text-xl font-semibold text-forest-900">
                    {circle.approvalRule.approvalsRequired} of {circle.approvalRule.approverCount}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{circle.approvalRule.description}</p>
                </dd>
              </div>
            </dl>
          </section>

          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="rules-heading"
          >
            <h2 id="rules-heading" className="text-xl text-forest-900">
              Rules of this circle
            </h2>
            <ul className="mt-4 space-y-3">
              {circle.rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-muted">
              By joining, you agree to contribute on schedule and accept the payout order and approval rule above.
              Circle rules are fixed for the life of the circle.
            </p>
          </section>

          <section
            className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
            aria-labelledby="rotation-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="rotation-heading" className="text-xl text-forest-900">
                  Payout rotation
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  One member receives the pot each cycle, in this order.
                </p>
              </div>
              <Badge variant="neutral" size="sm">
                Cycle {circle.currentCycle} of {circle.totalCycles}
              </Badge>
            </div>
            <PayoutTimeline timeline={timeline} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
            {joined ? (
              <div className="text-center">
                <span
                  className="mx-auto flex size-14 items-center justify-center rounded-3xl bg-forest-50 text-forest-700"
                  aria-hidden="true"
                >
                  <CheckCircle2 className="size-7" />
                </span>
                <h2 className="mt-4 text-2xl text-forest-900">You&apos;re in!</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  You&apos;ve joined {circle.name}. Your first contribution of{" "}
                  <span className="font-medium text-forest-900">{formatRlusd(circle.contributionAmount)}</span> is
                  due {relativeDueLabel(circle.nextContributionDue).toLowerCase()}.
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  <ButtonLink href={`/circles/${circle.id}`}>
                    Open the circle
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </ButtonLink>
                  <ButtonLink href="/dashboard" variant="outline">
                    Go to dashboard
                  </ButtonLink>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-ink-muted">
                  Testnet demo: joining only updates this browser tab. No wallet was connected and no money moved.
                </p>
              </div>
            ) : (
              <>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Your invitation</p>
                <h2 className="mt-2 text-2xl leading-snug text-forest-900">Join {circle.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  Commit to {formatRlusd(circle.contributionAmount)} {FREQUENCY_LABEL[circle.frequency].toLowerCase()}{" "}
                  for {circle.totalCycles} cycles and take your turn in the payout rotation.
                </p>

                <ul className="mt-4 space-y-2.5 border-t border-forest-900/8 pt-4 text-sm text-ink-soft">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                    No fee to join. The payout fee comes out of each payout.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                    Contributions stay in the circle&apos;s escrow, not a member&apos;s account.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-forest-600" aria-hidden="true" />
                    Advances need {circle.approvalRule.approvalsRequired} of {circle.approvalRule.approverCount}{" "}
                    member approvals.
                  </li>
                </ul>

                <Button size="lg" fullWidth className="mt-5" onClick={() => setConfirmOpen(true)}>
                  <UserPlus className="size-4" aria-hidden="true" />
                  Accept &amp; join circle
                </Button>
                <p className="mt-3 text-center text-xs leading-relaxed text-ink-muted">
                  You&apos;ll see a summary before confirming. Nothing is charged now.
                </p>
                <SampleRateNote className="mt-4" />
              </>
            )}
          </div>

          {!joined && (
            <p className="mt-4 px-1 text-xs leading-relaxed text-ink-muted">
              Changed your mind?{" "}
              <Link
                href="/dashboard"
                className="font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-2"
              >
                Back to your dashboard
              </Link>
            </p>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleAccept}
        title={`Join ${circle.name}?`}
        description={`You're committing to contribute ${formatRlusd(circle.contributionAmount)} ${FREQUENCY_LABEL[circle.frequency].toLowerCase()} for ${circle.totalCycles} cycles. Nothing is charged now.`}
        confirmLabel="Accept & join"
        loadingText="Joining…"
        icon={<UserPlus className="size-5" aria-hidden="true" />}
        note="Testnet demo: accepting stores your place in this browser tab only. No wallet is connected and no funds move."
      >
        <div className="divide-y divide-forest-900/8">
          <div className="flex items-start justify-between gap-4 pb-2.5">
            <span className="text-sm text-ink-soft">Contribution</span>
            <Amount value={circle.contributionAmount} size="sm" align="right" />
          </div>
          <div className="flex items-start justify-between gap-4 py-2.5">
            <span className="text-sm text-ink-soft">Schedule</span>
            <span className="text-right text-sm font-medium text-forest-900">
              {FREQUENCY_LABEL[circle.frequency]} · {circle.totalCycles} cycles
            </span>
          </div>
          <div className="flex items-start justify-between gap-4 py-2.5">
            <span className="text-sm text-ink-soft">First contribution due</span>
            <span className="text-right text-sm font-medium text-forest-900">
              {formatDate(circle.nextContributionDue)}
              <span className="block text-xs font-normal text-ink-muted">
                {relativeDueLabel(circle.nextContributionDue)}
              </span>
            </span>
          </div>
          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-sm text-ink-soft">Total you&apos;ll contribute</span>
            <Amount
              value={Math.round(circle.contributionAmount * circle.totalCycles * 100) / 100}
              size="sm"
              align="right"
            />
          </div>
        </div>
      </ConfirmDialog>

      {joining && (
        <span role="status" className="sr-only">
          Joining the circle…
        </span>
      )}
    </div>
  );
}

function JoinSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading invite">
      <span className="sr-only">Loading circle invite…</span>
      <div className="mb-8 space-y-3">
        <Skeleton className="h-3 w-36 rounded-full" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-4 w-full max-w-lg rounded-full" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    </div>
  );
}
