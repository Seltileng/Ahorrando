"use client";

import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { LoanRequest, LoanStatus } from "@/lib/types";
import { formatPercent, formatRlusd, relativeTimeLabel } from "@/lib/format";
import { Amount } from "@/components/ui/Amount";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";

const STATUS_META: Record<LoanStatus, { label: string; variant: BadgeVariant }> = {
  voting: { label: "Voting open", variant: "gold" },
  approved: { label: "Approved", variant: "green" },
  declined: { label: "Declined", variant: "red" },
  repaid: { label: "Repaid", variant: "neutral" },
};

const VOTE_STYLES = {
  approve: "border-forest-800/15 bg-forest-50 text-forest-800",
  decline: "border-red-200 bg-red-50 text-red-700",
  pending: "border-forest-900/10 bg-cream text-ink-muted",
} as const;

const VOTE_LABEL = {
  approve: "Approved",
  decline: "Declined",
  pending: "No vote yet",
} as const;

interface LoanRequestCardProps {
  request: LoanRequest;
  currentUserName: string;
  onApprove: (request: LoanRequest) => void;
  onDecline: (request: LoanRequest) => void | Promise<void>;
  declining?: boolean;
}

export function LoanRequestCard({
  request,
  currentUserName,
  onApprove,
  onDecline,
  declining = false,
}: LoanRequestCardProps) {
  const approvals = request.votes.filter((vote) => vote.decision === "approve").length;
  const meta = STATUS_META[request.status];
  const myVote = request.votes.find((vote) => vote.approverName === currentUserName);
  const isOwn = request.memberName === currentUserName;
  const canVote = request.status === "voting" && myVote?.decision === "pending";

  return (
    <article className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar initials={request.memberInitials} highlight={isOwn} />
          <div>
            <p className="text-sm font-semibold text-forest-900">
              {request.memberName}
              {isOwn && (
                <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-700">You</span>
              )}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Requested {relativeTimeLabel(request.requestedAt).toLowerCase()} · {request.cycles}{" "}
              {request.cycles === 1 ? "cycle" : "cycles"} to repay
            </p>
          </div>
        </div>
        <Badge variant={meta.variant}>{meta.label}</Badge>
      </div>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Advance requested</p>
          <Amount value={request.amount} size="lg" className="mt-1" />
        </div>
        <div className="sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Total to repay</p>
          <Amount value={request.totalRepayment} size="sm" align="right" className="mt-1" />
          <p className="mt-1 text-[11px] text-ink-muted">
            Includes {formatPercent(request.feeRate)} fee ({formatRlusd(request.feeAmount)})
          </p>
        </div>
      </div>

      <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-sm leading-relaxed text-ink-soft">
        &ldquo;{request.reason}&rdquo;
      </p>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <span className="font-medium text-forest-900">Approval progress</span>
          <span className="text-ink-muted">
            {approvals} of {request.approvalsRequired} needed · {request.votes.length}{" "}
            {request.votes.length === 1 ? "approver" : "approvers"}
          </span>
        </div>
        <ProgressBar
          value={Math.min(approvals, request.approvalsRequired)}
          max={request.approvalsRequired}
          label={`${approvals} of ${request.approvalsRequired} required approvals for ${request.memberName}'s advance`}
          tone={request.status === "declined" ? "red" : "forest"}
          className="mt-2"
        />
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Votes on this request">
          {request.votes.map((vote) => (
            <li
              key={vote.approverId}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
                VOTE_STYLES[vote.decision],
              )}
            >
              {vote.decision === "approve" && <CheckCircle2 className="size-3.5" aria-hidden="true" />}
              {vote.decision === "decline" && <XCircle className="size-3.5" aria-hidden="true" />}
              {vote.decision === "pending" && <Clock className="size-3.5" aria-hidden="true" />}
              {vote.approverName}
              <span className="opacity-70">· {VOTE_LABEL[vote.decision]}</span>
            </li>
          ))}
        </ul>
      </div>

      {canVote && (
        <div className="mt-5 flex flex-col gap-3 border-t border-forest-900/8 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-ink-muted">
            Your vote is needed. Approving can release funds from the reserve buffer once enough members agree.
          </p>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDecline(request)}
              loading={declining}
              loadingText="Declining…"
            >
              Decline
            </Button>
            <Button size="sm" onClick={() => onApprove(request)}>
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Approve
            </Button>
          </div>
        </div>
      )}

      {request.status === "voting" && myVote && myVote.decision !== "pending" && (
        <p className="mt-4 border-t border-forest-900/8 pt-4 text-xs leading-relaxed text-ink-muted">
          You {myVote.decision === "approve" ? "approved" : "declined"} this request. Waiting for other
          approvers.
        </p>
      )}

      {request.status === "approved" && (
        <p className="mt-4 flex items-start gap-2 border-t border-forest-900/8 pt-4 text-xs leading-relaxed text-forest-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Approved by the required approvers. {formatRlusd(request.totalRepayment)} is released from the reserve
          buffer and repaid over {request.cycles} {request.cycles === 1 ? "cycle" : "cycles"}.
        </p>
      )}

      {request.status === "declined" && (
        <p className="mt-4 border-t border-forest-900/8 pt-4 text-xs leading-relaxed text-ink-muted">
          Declined by approvers. No funds moved and nothing is owed.
        </p>
      )}

      {request.status === "repaid" && (
        <p className="mt-4 border-t border-forest-900/8 pt-4 text-xs leading-relaxed text-ink-muted">
          Repaid in full. The reserve buffer has been restored.
        </p>
      )}
    </article>
  );
}
