"use client";

import { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ExternalLink, ReceiptText } from "lucide-react";
import type { Transaction, TransactionType } from "@/lib/types";
import { formatDate, shortHash } from "@/lib/format";
import { explorerTxUrl } from "@/lib/explorer";
import { Amount } from "@/components/ui/Amount";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/States";
import { cn } from "@/lib/utils";

type FilterKey = "all" | "contribution" | "payout" | "advances";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "contribution", label: "Contributions" },
  { key: "payout", label: "Payouts" },
  { key: "advances", label: "Advances & fees" },
];

function matchesFilter(type: TransactionType, filter: FilterKey) {
  if (filter === "all") return true;
  if (filter === "advances") return type === "advance" || type === "repayment" || type === "fee";
  return type === filter;
}

interface TransactionListProps {
  transactions: Transaction[];
  showCircleName?: boolean;
  filterable?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function TransactionList({
  transactions,
  showCircleName = true,
  filterable = false,
  emptyTitle = "No transactions yet",
  emptyDescription = "Contributions, payouts and advances will appear here as the circle gets going.",
}: TransactionListProps) {
  const [filter, setFilter] = useState<FilterKey>("all");

  const visible = useMemo(
    () => transactions.filter((tx) => matchesFilter(tx.type, filter)),
    [transactions, filter],
  );

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title={emptyTitle}
        description={emptyDescription}
        className="border-forest-900/10 bg-cream/60 py-10"
      />
    );
  }

  return (
    <div>
      {filterable && (
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Filter transactions">
          {FILTERS.map((item) => {
            const active = filter === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.key)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-forest-800 bg-forest-800 text-cream"
                    : "border-forest-900/12 bg-white text-ink-soft hover:border-forest-800/30 hover:bg-cream",
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="rounded-2xl bg-cream px-4 py-8 text-center text-sm text-ink-muted">
          No {FILTERS.find((f) => f.key === filter)?.label.toLowerCase()} in this circle yet.
        </p>
      ) : (
        <ul className="divide-y divide-forest-900/8">
          {visible.map((tx) => {
            const incoming = tx.direction === "in";
            return (
              <li key={tx.id} className="flex flex-col gap-2.5 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:gap-4">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    className={cn(
                      "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl",
                      incoming ? "bg-forest-50 text-forest-700" : "bg-cream-100 text-ink-soft",
                    )}
                    aria-hidden="true"
                  >
                    {incoming ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium leading-snug text-forest-900">
                      {tx.description}
                      {tx.status !== "confirmed" && (
                        <Badge variant={tx.status === "pending" ? "gold" : "red"} size="sm">
                          {tx.status === "pending" ? "Pending" : "Failed"}
                        </Badge>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      {tx.memberName}
                      {showCircleName ? ` · ${tx.circleName}` : ""} · {formatDate(tx.date)}
                    </p>
                    <a
                      href={explorerTxUrl(tx.txHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Sample explorer link for ${tx.description} (opens XRPL Testnet explorer in a new tab)`}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-forest-700 underline decoration-forest-700/30 underline-offset-2 transition-colors hover:decoration-forest-700"
                    >
                      Sample explorer link
                      <span className="font-mono text-[10px] text-ink-muted">{shortHash(tx.txHash).slice(0, 9)}…</span>
                      <ExternalLink className="size-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
                <div className="shrink-0 pl-12 sm:pl-0 sm:text-right">
                  <Amount value={tx.amount} size="sm" sign={tx.direction} align="right" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
