import { ExternalLink } from "lucide-react";
import type { RepaymentRecord } from "@/lib/types";
import { formatDate, shortHash } from "@/lib/format";
import { explorerTxUrl } from "@/lib/explorer";
import { Amount } from "@/components/ui/Amount";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function RepaymentTable({ records }: { records: RepaymentRecord[] }) {
  return (
    <div className="-mx-5 mt-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">Recent contribution repayments and their status</caption>
        <thead>
          <tr className="border-b border-forest-900/10 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            <th scope="col" className="pb-3 pr-4 font-semibold">
              Circle
            </th>
            <th scope="col" className="pb-3 pr-4 font-semibold">
              Date
            </th>
            <th scope="col" className="pb-3 pr-4 font-semibold">
              Status
            </th>
            <th scope="col" className="pb-3 pr-4 text-right font-semibold">
              Amount
            </th>
            <th scope="col" className="pb-3 text-right font-semibold">
              Receipt
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-forest-900/8">
          {records.map((record) => (
            <tr key={record.id}>
              <td className="py-3.5 pr-4">
                <p className="font-medium leading-snug text-forest-900">{record.circleName}</p>
                <p className="mt-0.5 text-xs text-ink-muted">Contribution</p>
              </td>
              <td className="whitespace-nowrap py-3.5 pr-4 text-xs text-ink-soft">{formatDate(record.date)}</td>
              <td className="py-3.5 pr-4">
                <StatusBadge status={record.status} />
              </td>
              <td className="py-3.5 pr-4 text-right align-top">
                <Amount value={record.amount} size="sm" align="right" />
              </td>
              <td className="whitespace-nowrap py-3.5 text-right align-top">
                <a
                  href={explorerTxUrl(record.txHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Sample explorer link for ${record.circleName} contribution on ${formatDate(record.date)} (opens XRPL Testnet explorer in a new tab)`}
                  className="inline-flex items-center gap-1 rounded-sm text-[11px] font-medium text-forest-700 underline decoration-forest-700/30 underline-offset-2 transition-colors hover:decoration-forest-700"
                >
                  <span className="font-mono text-[10px] text-ink-muted">{shortHash(record.txHash).slice(0, 9)}…</span>
                  Sample link
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
