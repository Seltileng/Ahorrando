import type { AdminMember, AdminMemberStatus } from "@/lib/types";

const STATUS_LABEL: Record<AdminMemberStatus, string> = {
  active: "Active",
  pending: "Pending",
  late: "Late",
};

function csvCell(value: string | number | null): string {
  if (value === null) return "";
  const text = String(value);
  // Quote anything that contains a comma, quote or line break; double inner quotes.
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Builds a mock CSV export of the members currently shown in the admin table.
 * Pure and synchronous so it can be tested or swapped for a real report endpoint.
 */
export function buildMembersCsv(members: AdminMember[]): string {
  const header = [
    "Member",
    "Circle",
    "Role",
    "Status",
    "Total contributed (RLUSD)",
    "Joined",
    "Last payment",
  ];
  const rows = members.map((member) => [
    member.name,
    member.circleName,
    member.role,
    STATUS_LABEL[member.status],
    member.totalContributed,
    member.joinedAt.slice(0, 10),
    member.lastPaymentDate ? member.lastPaymentDate.slice(0, 10) : "No payment yet",
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function membersCsvFilename(now = new Date()): string {
  const stamp = now.toISOString().slice(0, 10);
  return `ahorrando-members-${stamp}.csv`;
}
