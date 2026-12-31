import type { Member } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/utils";

export function PaymentTable({ members }: { members: Member[] }) {
  return (
    <div className="-mx-5 mt-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
        <caption className="sr-only">Member payment status for the current cycle</caption>
        <thead>
          <tr className="border-b border-forest-900/10 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
            <th scope="col" className="pb-3 pr-4 font-semibold">
              Member
            </th>
            <th scope="col" className="pb-3 pr-4 font-semibold">
              This cycle
            </th>
            <th scope="col" className="pb-3 pr-4 font-semibold">
              Paid on
            </th>
            <th scope="col" className="pb-3 text-right font-semibold">
              Turn
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-forest-900/8">
          {members.map((member) => (
            <tr key={member.id} className={cn(member.isCurrentUser && "bg-gold-50/50")}>
              <td className="py-3 pr-4">
                <div className="flex items-center gap-3">
                  <Avatar initials={member.initials} size="sm" highlight={member.isCurrentUser} />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-forest-900">
                      {member.name}
                      {member.isCurrentUser && (
                        <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-700">
                          You
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-ink-muted">{member.role}</p>
                  </div>
                </div>
              </td>
              <td className="py-3 pr-4">
                <StatusBadge status={member.paymentStatus} />
              </td>
              <td className="whitespace-nowrap py-3 pr-4 text-xs text-ink-soft">
                {member.paidAt ? formatDate(member.paidAt) : <span className="text-ink-muted">Not yet</span>}
              </td>
              <td className="whitespace-nowrap py-3 text-right text-sm font-medium text-forest-900">
                #{member.payoutPosition}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
