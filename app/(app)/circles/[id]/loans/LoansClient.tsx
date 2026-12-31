"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, HandCoins, SearchX, ShieldCheck, Users, Wallet } from "lucide-react";
import {
  castVote,
  getCircleLoans,
  requestAdvance,
  type MockRequestOptions,
} from "@/lib/api";
import { useMockQuery } from "@/lib/hooks/useMockQuery";
import { formatNaira, formatPercent, formatRlusd, roundMoneyForDisplay } from "@/lib/format";
import { loanTotals, user } from "@/lib/mock";
import { PageHeader } from "@/components/app/PageHeader";
import { LoanRequestCard } from "@/components/app/LoanRequestCard";
import { StatCard } from "@/components/ui/StatCard";
import { Amount, SampleRateNote } from "@/components/ui/Amount";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton, StatCardSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import type { LoanRequest } from "@/lib/types";

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
      <span className="shrink-0 text-sm text-ink-soft">{label}</span>
      <div className="min-w-0 text-right">{children}</div>
    </div>
  );
}

export function LoansClient() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : params.id?.[0] ?? "";
  const { toast } = useToast();

  const { data, loading, error, reload } = useMockQuery(
    (opts: MockRequestOptions) => getCircleLoans(id, opts),
    `loans-${id}`,
  );

  const [overrides, setOverrides] = useState<Record<string, LoanRequest>>({});
  const [extraRequests, setExtraRequests] = useState<LoanRequest[]>([]);

  const [amountInput, setAmountInput] = useState("");
  const [cycles, setCycles] = useState(2);
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [voteTarget, setVoteTarget] = useState<LoanRequest | null>(null);
  const [decliningId, setDecliningId] = useState<string | null>(null);

  useEffect(() => {
    setOverrides({});
    setExtraRequests([]);
  }, [data]);

  const requests = useMemo(() => {
    if (!data) return [];
    const base = data.requests.map((request) => overrides[request.id] ?? request);
    const extra = extraRequests.map((request) => overrides[request.id] ?? request);
    return [...extra, ...base].sort(
      (a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime(),
    );
  }, [data, overrides, extraRequests]);

  if (loading) return <LoansSkeleton />;

  if (error) {
    return (
      <>
        <PageHeader
          backHref={`/circles/${id}`}
          backLabel="Back to circle"
          eyebrow="Emergency advances"
          title="Advances"
        />
        <ErrorState
          title="We couldn't load advances for this circle"
          description="The demo data didn't come through. Try again, or use the preview menu to switch back to the normal state."
          onRetry={reload}
        />
      </>
    );
  }

  if (!data) {
    return (
      <>
        <PageHeader backHref="/dashboard" backLabel="All circles" eyebrow="Emergency advances" title="Circle not found" />
        <EmptyState
          icon={SearchX}
          title="We couldn't find that circle"
          description="Advances belong to a circle, and this one isn't in the demo data. Head back to your dashboard to pick a circle."
          className="py-14"
          action={<ButtonLink href="/dashboard">Back to dashboard</ButtonLink>}
        />
      </>
    );
  }

  const { circleName, reserveBuffer, reserveTarget, eligibleMax, feeTiers, approverCount, approvalsRequired } = data;

  const tier = feeTiers.find((item) => item.cycles === cycles) ?? feeTiers[0];
  const parsedAmount = Number(amountInput);
  const safeAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;
  const totals = loanTotals(safeAmount, tier.feeRate);
  const perCycle = roundMoneyForDisplay(totals.totalRepayment / Math.max(cycles, 1));

  function validate() {
    const next: { amount?: string; reason?: string } = {};
    if (amountInput.trim() === "" || Number.isNaN(parsedAmount)) {
      next.amount = "Enter an amount in RLUSD.";
    } else if (parsedAmount < 10) {
      next.amount = "The smallest advance is 10 RLUSD.";
    } else if (parsedAmount > eligibleMax) {
      next.amount = `You can request up to ${eligibleMax} RLUSD from this circle's reserve.`;
    }
    if (reason.trim().length < 8) {
      next.reason = "Tell members what the advance is for (at least 8 characters).";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (validate()) setConfirmOpen(true);
  }

  function resetForm() {
    setAmountInput("");
    setReason("");
    setCycles(2);
    setErrors({});
  }

  async function handleConfirmRequest() {
    setSubmitting(true);
    try {
      const created = await requestAdvance({
        circleId: id,
        amount: safeAmount,
        cycles,
        reason: reason.trim(),
      });
      setExtraRequests((current) => [created, ...current]);
      setConfirmOpen(false);
      resetForm();
      toast("Advance request submitted for a member vote.");
    } catch {
      toast("We couldn't submit the request. Please try again.", "error");
      throw new Error("submit failed");
    } finally {
      setSubmitting(false);
    }
  }

  const approvalsOnTarget = voteTarget
    ? voteTarget.votes.filter((vote) => vote.decision === "approve").length
    : 0;
  const targetWillApprove = Boolean(voteTarget && approvalsOnTarget + 1 >= voteTarget.approvalsRequired);

  async function handleApprove() {
    if (!voteTarget) return;
    try {
      await castVote(voteTarget.id, "approve");
      const target = voteTarget;
      setOverrides((current) => {
        const base = current[target.id] ?? target;
        const votes = base.votes.map((vote) =>
          vote.approverName === user.name ? { ...vote, decision: "approve" as const } : vote,
        );
        const approvals = votes.filter((vote) => vote.decision === "approve").length;
        return {
          ...current,
          [target.id]: {
            ...base,
            votes,
            status: approvals >= base.approvalsRequired ? "approved" : base.status,
          },
        };
      });
      const approvalsNow = approvalsOnTarget + 1;
      setVoteTarget(null);
      toast(
        approvalsNow >= target.approvalsRequired
          ? `Approval recorded — ${approvalsNow} of ${target.approvalsRequired} approvals. The advance is approved.`
          : `Approval recorded — ${approvalsNow} of ${target.approvalsRequired} approvals so far.`,
      );
    } catch {
      toast("We couldn't record your vote. Please try again.", "error");
      throw new Error("vote failed");
    }
  }

  async function handleDecline(request: LoanRequest) {
    setDecliningId(request.id);
    try {
      await castVote(request.id, "decline");
      setOverrides((current) => {
        const base = current[request.id] ?? request;
        const votes = base.votes.map((vote) =>
          vote.approverName === user.name ? { ...vote, decision: "decline" as const } : vote,
        );
        const declines = votes.filter((vote) => vote.decision === "decline").length;
        const impossible = votes.length - declines < base.approvalsRequired;
        return {
          ...current,
          [request.id]: { ...base, votes, status: impossible ? "declined" : base.status },
        };
      });
      toast("Decline recorded.");
    } catch {
      toast("We couldn't record your vote. Please try again.", "error");
    } finally {
      setDecliningId(null);
    }
  }

  return (
    <div>
      <PageHeader
        backHref={`/circles/${id}`}
        backLabel={circleName}
        eyebrow="Emergency advances"
        title="Borrow a little from the circle's reserve."
        description="Members can request an advance from the reserve buffer and repay it over 1–3 cycles. The fee is shown before you confirm, and nothing moves until enough members approve."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Reserve buffer"
          icon={ShieldCheck}
          hint={`Target ${formatRlusd(reserveTarget)} · advances come from this cushion only`}
        >
          <Amount value={reserveBuffer} size="lg" />
        </StatCard>
        <StatCard label="You can request up to" icon={Wallet} hint="Half of the current reserve buffer">
          <Amount value={eligibleMax} size="lg" />
        </StatCard>
        <StatCard
          label="Approvals needed"
          icon={Users}
          hint={`${approvalsRequired} of ${approverCount} ${approverCount === 1 ? "member" : "members"} must approve before funds move.`}
        >
          <p className="font-display text-3xl font-semibold leading-none text-forest-900">
            {approvalsRequired} <span className="font-sans text-lg font-normal text-ink-muted">of</span>{" "}
            {approverCount}
          </p>
        </StatCard>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section
          className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
          aria-labelledby="request-form-heading"
        >
          <div className="flex items-center gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gold-50 text-gold-800"
              aria-hidden="true"
            >
              <HandCoins className="size-5" />
            </span>
            <div>
              <h2 id="request-form-heading" className="text-xl text-forest-900">
                Request an advance
              </h2>
              <p className="text-sm text-ink-muted">The fee is shown before you confirm.</p>
            </div>
          </div>

          {eligibleMax < 10 ? (
            <div className="mt-5 rounded-2xl bg-cream px-4 py-6 text-center">
              <p className="text-sm font-medium text-forest-900">Advances aren&apos;t open yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-ink-muted">
                This circle&apos;s reserve buffer holds {formatRlusd(reserveBuffer)}. Once it reaches at least 20
                RLUSD, members can request up to half (minimum 10 RLUSD).
              </p>
            </div>
          ) : (
          <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
            <Field
              label="Advance amount"
              htmlFor="advance-amount"
              error={errors.amount}
              hint={`Between 10 and ${eligibleMax} RLUSD (half of the reserve buffer).`}
            >
              <div className="relative">
                <Input
                  id="advance-amount"
                  type="number"
                  inputMode="decimal"
                  min={10}
                  max={eligibleMax}
                  step="0.01"
                  placeholder="e.g. 45"
                  value={amountInput}
                  onChange={(event) => setAmountInput(event.target.value)}
                  aria-invalid={errors.amount ? true : undefined}
                  aria-describedby={errors.amount ? "advance-amount-error" : "advance-amount-hint"}
                  className="pr-20"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-muted">
                  RLUSD
                </span>
              </div>
            </Field>

            <Field label="Repayment period" htmlFor="advance-cycles" hint="A shorter repayment means a smaller fee.">
              <Select
                id="advance-cycles"
                value={cycles}
                onChange={(event) => setCycles(Number(event.target.value))}
              >
                {feeTiers.map((item) => (
                  <option key={item.cycles} value={item.cycles}>
                    {item.label} · {formatPercent(item.feeRate)} fee
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="What is it for?"
              htmlFor="advance-reason"
              error={errors.reason}
              hint="A short note helps members decide."
            >
              <Textarea
                id="advance-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="e.g. Restocking fabric before the festive season"
                maxLength={180}
                aria-invalid={errors.reason ? true : undefined}
                aria-describedby={errors.reason ? "advance-reason-error" : "advance-reason-hint"}
              />
            </Field>

            <div className="rounded-2xl bg-forest-900 p-4 text-cream sm:p-5" aria-live="polite">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">Fee preview</p>
                <Badge variant="on-dark" size="sm">
                  {formatPercent(tier.feeRate)} fee
                </Badge>
              </div>
              <dl className="mt-3 divide-y divide-cream/10">
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-sm text-cream/70">Advance amount</dt>
                  <dd>
                    <Amount value={safeAmount} size="sm" tone="dark" align="right" />
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-sm text-cream/70">Fee ({formatPercent(tier.feeRate)})</dt>
                  <dd>
                    <Amount value={totals.feeAmount} size="sm" tone="dark" align="right" />
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-sm font-medium text-cream">Total to repay</dt>
                  <dd>
                    <Amount value={totals.totalRepayment} size="md" tone="dark" align="right" />
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-sm text-cream/70">
                    Per cycle ({cycles} {cycles === 1 ? "cycle" : "cycles"})
                  </dt>
                  <dd>
                    <Amount value={perCycle} size="sm" tone="dark" align="right" />
                  </dd>
                </div>
              </dl>
              <p className="mt-2 text-xs leading-relaxed text-cream/55">
                The fee is added to the advance and repaid with it. Nothing is charged until you confirm and enough
                members approve.
              </p>
            </div>

            <Button type="submit" size="lg" fullWidth>
              Review &amp; request advance
            </Button>
            <p className="text-center text-xs leading-relaxed text-ink-muted">
              You&apos;ll confirm the fee and repayment plan before the request is sent.
            </p>
          </form>
          )}
        </section>

        <section aria-labelledby="requests-heading" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="requests-heading" className="text-2xl text-forest-900">
                Requests &amp; votes
              </h2>
              <p className="mt-1 max-w-lg text-sm leading-relaxed text-ink-muted">
                Votes are visible to every member. {approvalsRequired} of {approverCount} approvals releases an
                advance from the reserve.
              </p>
            </div>
            <Badge variant="neutral" size="sm">
              {requests.length} {requests.length === 1 ? "request" : "requests"}
            </Badge>
          </div>

          {requests.length === 0 ? (
            <EmptyState
              icon={HandCoins}
              title="No advance requests yet"
              description="When a member asks for an advance from the reserve, it will appear here with its fee and member votes."
              className="py-14"
            />
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <LoanRequestCard
                  key={request.id}
                  request={request}
                  currentUserName={user.name}
                  onApprove={(req) => setVoteTarget(req)}
                  onDecline={handleDecline}
                  declining={decliningId === request.id}
                />
              ))}
            </div>
          )}

          <SampleRateNote className="mt-4" />
        </section>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmRequest}
        title="Request this advance?"
        description="Members will vote before anything moves. Review the fee and repayment plan below."
        confirmLabel="Submit request"
        loadingText="Submitting…"
        icon={<HandCoins className="size-5" aria-hidden="true" />}
        note={`Testnet demo: no funds move. If approved, ${formatRlusd(safeAmount)} would be released from the reserve buffer and ${formatRlusd(totals.totalRepayment)} repaid over ${cycles} ${cycles === 1 ? "cycle" : "cycles"}.`}
      >
        <div className="divide-y divide-forest-900/8">
          <SummaryRow label="Advance amount">
            <Amount value={safeAmount} size="sm" align="right" />
          </SummaryRow>
          <SummaryRow label={`Fee (${formatPercent(tier.feeRate)})`}>
            <Amount value={totals.feeAmount} size="sm" align="right" />
          </SummaryRow>
          <SummaryRow label="Total to repay">
            <Amount value={totals.totalRepayment} size="md" align="right" />
          </SummaryRow>
          <SummaryRow label="Repayment plan">
            <p className="text-sm font-medium text-forest-900">
              {cycles} {cycles === 1 ? "cycle" : "cycles"} · about {formatRlusd(perCycle)} per cycle
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">≈ {formatNaira(perCycle)} · sample rate</p>
          </SummaryRow>
          <SummaryRow label="Reason">
            <p className="text-sm text-ink-soft">{reason.trim()}</p>
          </SummaryRow>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(voteTarget)}
        onClose={() => setVoteTarget(null)}
        onConfirm={handleApprove}
        title="Approve this advance?"
        description={
          voteTarget
            ? targetWillApprove
              ? `Your approval gives ${voteTarget.memberName}'s request ${approvalsOnTarget + 1} of ${voteTarget.approvalsRequired} approvals, so ${formatRlusd(voteTarget.amount)} will be released from the reserve buffer to ${voteTarget.memberName}. It is repaid over ${voteTarget.cycles} ${voteTarget.cycles === 1 ? "cycle" : "cycles"}.`
              : `Your approval will be recorded. ${formatRlusd(voteTarget.amount)} only moves once ${voteTarget.approvalsRequired} members approve.`
            : ""
        }
        confirmLabel="Approve advance"
        cancelLabel="Not yet"
        loadingText="Recording vote…"
        icon={<CheckCircle2 className="size-5" aria-hidden="true" />}
        note="Testnet demo: voting is recorded locally and no funds actually move."
      >
        {voteTarget && (
          <div className="divide-y divide-forest-900/8">
            <SummaryRow label="Member">
              <p className="text-sm font-medium text-forest-900">{voteTarget.memberName}</p>
            </SummaryRow>
            <SummaryRow label="Advance amount">
              <Amount value={voteTarget.amount} size="sm" align="right" />
            </SummaryRow>
            <SummaryRow label="Total to repay">
              <Amount value={voteTarget.totalRepayment} size="sm" align="right" />
            </SummaryRow>
            <SummaryRow label="Approval progress after your vote">
              <p className="text-sm font-medium text-forest-900">
                {approvalsOnTarget + 1} of {voteTarget.approvalsRequired} needed
              </p>
            </SummaryRow>
          </div>
        )}
      </ConfirmDialog>

      {submitting && <span className="sr-only" role="status">Submitting your request…</span>}
    </div>
  );
}

function LoansSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading advances">
      <span className="sr-only">Loading advances…</span>
      <div className="mb-8 space-y-3">
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="h-3 w-28 rounded-full" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl rounded-full" />
        <Skeleton className="h-4 w-2/3 max-w-md rounded-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Skeleton className="h-[34rem] rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </div>
    </div>
  );
}
