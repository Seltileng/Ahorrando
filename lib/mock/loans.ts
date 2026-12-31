import type { LoanRequest } from "@/lib/types";
import { daysFromNow, roundMoney } from "./helpers";

export const loanFeeTiers = [
  { cycles: 1, feeRate: 0.01, label: "Repay in 1 cycle" },
  { cycles: 2, feeRate: 0.015, label: "Repay in 2 cycles" },
  { cycles: 3, feeRate: 0.025, label: "Repay in 3 cycles" },
] as const;

export function loanTotals(amount: number, feeRate: number) {
  const feeAmount = roundMoney(amount * feeRate);
  return { feeAmount, totalRepayment: roundMoney(amount + feeAmount) };
}

export const loans: LoanRequest[] = [
  {
    id: "loan-1",
    circleId: "c1",
    circleName: "Balogun Market Ajo",
    memberId: "c1-m3",
    memberName: "Ngozi Umeh",
    memberInitials: "NU",
    amount: 45,
    feeRate: 0.015,
    ...loanTotals(45, 0.015),
    cycles: 2,
    reason: "Restocking fabric before the festive season.",
    requestedAt: daysFromNow(-2, 11),
    status: "voting",
    approvalsRequired: 2,
    votes: [
      { approverId: "c1-m1", approverName: "Funke Adebayo", initials: "FA", decision: "approve" },
      { approverId: "c1-m4", approverName: "Chinedu Eze", initials: "CE", decision: "pending" },
      { approverId: "c1-m7", approverName: "Amara Okafor", initials: "AO", decision: "pending" },
    ],
  },
  {
    id: "loan-2",
    circleId: "c1",
    circleName: "Balogun Market Ajo",
    memberId: "c1-m2",
    memberName: "Ibrahim Musa",
    memberInitials: "IM",
    amount: 75,
    feeRate: 0.025,
    ...loanTotals(75, 0.025),
    cycles: 3,
    reason: "Buying a deep freezer for my shop.",
    requestedAt: daysFromNow(-5, 11),
    status: "approved",
    approvalsRequired: 2,
    votes: [
      { approverId: "c1-m1", approverName: "Funke Adebayo", initials: "FA", decision: "approve" },
      { approverId: "c1-m4", approverName: "Chinedu Eze", initials: "CE", decision: "approve" },
      { approverId: "c1-m7", approverName: "Amara Okafor", initials: "AO", decision: "pending" },
    ],
  },
  {
    id: "loan-3",
    circleId: "c1",
    circleName: "Balogun Market Ajo",
    memberId: "c1-m7",
    memberName: "Amara Okafor",
    memberInitials: "AO",
    amount: 30,
    feeRate: 0.01,
    ...loanTotals(30, 0.01),
    cycles: 1,
    reason: "Medical check-up at the clinic.",
    requestedAt: daysFromNow(-24, 11),
    status: "repaid",
    approvalsRequired: 2,
    votes: [
      { approverId: "c1-m1", approverName: "Funke Adebayo", initials: "FA", decision: "approve" },
      { approverId: "c1-m4", approverName: "Chinedu Eze", initials: "CE", decision: "approve" },
      { approverId: "c1-m2", approverName: "Ibrahim Musa", initials: "IM", decision: "approve" },
    ],
  },
  {
    id: "loan-4",
    circleId: "c1",
    circleName: "Balogun Market Ajo",
    memberId: "c1-m5",
    memberName: "Bola Ajayi",
    memberInitials: "BA",
    amount: 50,
    feeRate: 0.025,
    ...loanTotals(50, 0.025),
    cycles: 3,
    reason: "School fees top-up for two children.",
    requestedAt: daysFromNow(-9, 11),
    status: "declined",
    approvalsRequired: 2,
    votes: [
      { approverId: "c1-m1", approverName: "Funke Adebayo", initials: "FA", decision: "decline" },
      { approverId: "c1-m4", approverName: "Chinedu Eze", initials: "CE", decision: "decline" },
      { approverId: "c1-m7", approverName: "Amara Okafor", initials: "AO", decision: "approve" },
    ],
  },
];
