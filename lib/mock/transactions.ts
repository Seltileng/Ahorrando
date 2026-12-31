import type { Transaction, TransactionType } from "@/lib/types";
import { daysFromNow, roundMoney, sampleTxHash } from "./helpers";

function tx(
  id: string,
  circleId: string,
  circleName: string,
  type: TransactionType,
  amount: number,
  direction: Transaction["direction"],
  description: string,
  memberName: string,
  days: number,
  status: Transaction["status"] = "confirmed",
): Transaction {
  return {
    id,
    circleId,
    circleName,
    type,
    amount: roundMoney(amount),
    direction,
    description,
    memberName,
    date: daysFromNow(days, 9 + (Math.abs(days) % 8)),
    txHash: sampleTxHash(`${id}-${circleId}-${description}`),
    status,
  };
}

export const transactions: Transaction[] = [
  // Balogun Market Ajo (c1)
  tx("t-c1-01", "c1", "Balogun Market Ajo", "contribution", 25, "in", "Cycle 4 contribution", "Amara Okafor", -2),
  tx("t-c1-02", "c1", "Balogun Market Ajo", "contribution", 25, "in", "Cycle 4 contribution", "Funke Adebayo", -2),
  tx("t-c1-03", "c1", "Balogun Market Ajo", "contribution", 25, "in", "Cycle 4 contribution", "Ibrahim Musa", -2),
  tx("t-c1-04", "c1", "Balogun Market Ajo", "contribution", 25, "in", "Cycle 4 contribution", "Halima Sani", -1),
  tx("t-c1-05", "c1", "Balogun Market Ajo", "contribution", 25, "in", "Cycle 4 contribution", "Ngozi Umeh", -1),
  tx("t-c1-06", "c1", "Balogun Market Ajo", "contribution", 25, "in", "Cycle 4 contribution", "Chinedu Eze", -1),
  tx(
    "t-c1-07",
    "c1",
    "Balogun Market Ajo",
    "payout",
    248.13,
    "out",
    "Cycle 3 payout to Ngozi Umeh (net of 0.75% fee)",
    "Ngozi Umeh",
    -2,
  ),
  tx("t-c1-08", "c1", "Balogun Market Ajo", "fee", 1.88, "out", "Payout fee (0.75%) — cycle 3", "Circle escrow", -2),
  tx("t-c1-09", "c1", "Balogun Market Ajo", "repayment", 15.22, "in", "Advance repayment — instalment 2 of 2", "Amara Okafor", -6),
  tx("t-c1-10", "c1", "Balogun Market Ajo", "repayment", 15.23, "in", "Advance repayment — instalment 1 of 2", "Amara Okafor", -13),
  tx("t-c1-11", "c1", "Balogun Market Ajo", "advance", 30.45, "out", "Emergency advance disbursed (30.00 + 0.45 fee)", "Amara Okafor", -20),
  tx(
    "t-c1-12",
    "c1",
    "Balogun Market Ajo",
    "payout",
    248.13,
    "out",
    "Cycle 2 payout to Ibrahim Musa (net of 0.75% fee)",
    "Ibrahim Musa",
    -9,
  ),
  tx("t-c1-13", "c1", "Balogun Market Ajo", "fee", 1.88, "out", "Payout fee (0.75%) — cycle 2", "Circle escrow", -9),

  // Kolade Family Circle (c2)
  tx("t-c2-01", "c2", "Kolade Family Circle", "contribution", 100, "in", "Cycle 2 contribution", "Kemi Kolade", -8),
  tx("t-c2-02", "c2", "Kolade Family Circle", "contribution", 100, "in", "Cycle 2 contribution", "Bisi Kolade", -8),
  tx("t-c2-03", "c2", "Kolade Family Circle", "contribution", 100, "in", "Cycle 2 contribution", "Tunde Kolade", -8),
  tx("t-c2-04", "c2", "Kolade Family Circle", "contribution", 100, "in", "Cycle 2 contribution", "Amara Okafor", -7),
  tx("t-c2-05", "c2", "Kolade Family Circle", "contribution", 100, "in", "Cycle 2 contribution", "Damilola Kolade", -7),
  tx(
    "t-c2-06",
    "c2",
    "Kolade Family Circle",
    "payout",
    597,
    "out",
    "Cycle 1 payout to Kemi Kolade (net of 0.5% fee)",
    "Kemi Kolade",
    -8,
  ),
  tx("t-c2-07", "c2", "Kolade Family Circle", "fee", 3, "out", "Payout fee (0.5%) — cycle 1", "Circle escrow", -8),

  // NYSC Friends Savings (c3)
  tx("t-c3-01", "c3", "NYSC Friends Savings", "contribution", 15, "in", "Cycle 5 contribution", "Emeka Obi", -4),
  tx("t-c3-02", "c3", "NYSC Friends Savings", "contribution", 15, "in", "Cycle 5 contribution", "Aisha Bello", -4),
  tx("t-c3-03", "c3", "NYSC Friends Savings", "contribution", 15, "in", "Cycle 5 contribution", "Ngozi Umeh", -3),
  tx("t-c3-04", "c3", "NYSC Friends Savings", "contribution", 15, "in", "Cycle 5 contribution", "Amara Okafor", -3),
  tx(
    "t-c3-05",
    "c3",
    "NYSC Friends Savings",
    "payout",
    74.63,
    "out",
    "Cycle 4 payout to Ngozi Umeh (net of 0.5% fee)",
    "Ngozi Umeh",
    -10,
  ),
  tx("t-c3-06", "c3", "NYSC Friends Savings", "fee", 0.38, "out", "Payout fee (0.5%) — cycle 4", "Circle escrow", -10),

  // New Dawn Traders (c4)
  tx("t-c4-01", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "Ada Nwosu", -5),
  tx("t-c4-02", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "Kunle Adeyemi", -5),
  tx("t-c4-03", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "Amara Okafor", -4),
  tx("t-c4-04", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "Musa Ibrahim", -4),
  tx("t-c4-05", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "Grace Peters", -3),
  tx("t-c4-06", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "Zainab Yusuf", -3),
  tx("t-c4-07", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "Rita Okafor", -3),
  tx("t-c4-08", "c4", "New Dawn Traders", "contribution", 40, "in", "Cycle 1 contribution", "John Danjuma", -2),
];
