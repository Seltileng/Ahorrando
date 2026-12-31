import type { Circle, PayoutTurn } from "@/lib/types";
import { FREQUENCY_DAYS } from "@/lib/format";
import { explorerTxUrl } from "@/lib/explorer";

/** ISO timestamp relative to now (client-side mock data). */
export function daysFromNow(days: number, hour = 10, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Deterministic, fake 64-character uppercase hex string for sample explorer links. */
export function sampleTxHash(seed: string): string {
  let hash = 2166136261;
  let out = "";
  for (let i = 0; i < 64; i++) {
    const code = seed.charCodeAt(i % seed.length) || 7;
    hash = Math.imul(hash ^ code ^ (i * 31), 16777619) >>> 0;
    out += ((hash >>> (i % 24)) & 0xf).toString(16);
  }
  return out.toUpperCase();
}

export const sampleExplorerUrl = explorerTxUrl;

export function potPerCycle(circle: Pick<Circle, "contributionAmount" | "memberCount">): number {
  return roundMoney(circle.contributionAmount * circle.memberCount);
}

export function netPayout(circle: Pick<Circle, "contributionAmount" | "memberCount" | "feeRate">): number {
  return roundMoney(potPerCycle(circle) * (1 - circle.feeRate));
}

export function buildPayoutTimeline(circle: Circle): PayoutTurn[] {
  const step = FREQUENCY_DAYS[circle.frequency];
  const pot = potPerCycle(circle);
  return circle.payoutOrder.map((memberId, index) => {
    const position = index + 1;
    const member = circle.members.find((m) => m.id === memberId);
    let status: PayoutTurn["status"];
    let date: string;

    if (position < circle.currentCycle) {
      status = "paid";
      date = addDays(circle.nextPayoutDate, -(circle.currentCycle - position) * step);
    } else if (position === circle.currentCycle) {
      status = "current";
      date = circle.nextPayoutDate;
    } else {
      status = "upcoming";
      date = addDays(circle.nextPayoutDate, (position - circle.currentCycle) * step);
    }

    return {
      position,
      memberId,
      memberName: member?.name ?? "Member",
      initials: member?.initials ?? "M",
      isCurrentUser: Boolean(member?.isCurrentUser),
      status,
      date,
      amount: pot,
    };
  });
}

export function monthLabels(count: number): string[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return d.toLocaleDateString("en-GB", { month: "short" });
  });
}
