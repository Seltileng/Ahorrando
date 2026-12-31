import type { Alert, ReputationProfile, User } from "@/lib/types";
import { daysFromNow, monthLabels, sampleTxHash } from "./helpers";
import { transactions } from "./transactions";

export const user: User = {
  id: "u-amara",
  name: "Amara Okafor",
  firstName: "Amara",
  initials: "AO",
  email: "amara.okafor@example.com",
  memberSince: daysFromNow(-320),
};

function txBy(id: string) {
  const found = transactions.find((t) => t.id === id);
  return { hash: found?.txHash ?? sampleTxHash(id), date: found?.date ?? daysFromNow(-1) };
}

const onTimeSeries = [3, 4, 4, 5, 3, 4, 5, 4, 3, 4, 4, 3];
const lateSeries = [0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0];
const months = monthLabels(12);

export const reputation: ReputationProfile = {
  score: 742,
  maxScore: 850,
  tier: "Trusted saver",
  onTimePayments: onTimeSeries.reduce((a, b) => a + b, 0),
  latePayments: lateSeries.reduce((a, b) => a + b, 0),
  circlesCompleted: 3,
  currentStreak: 14,
  history: months.map((month, i) => ({
    month,
    onTime: onTimeSeries[i],
    late: lateSeries[i],
  })),
  recentRepayments: [
    {
      id: "rr-1",
      circleName: "Balogun Market Ajo",
      date: txBy("t-c1-01").date,
      amount: 25,
      status: "paid",
      txHash: txBy("t-c1-01").hash,
    },
    {
      id: "rr-2",
      circleName: "NYSC Friends Savings",
      date: txBy("t-c3-04").date,
      amount: 15,
      status: "paid",
      txHash: txBy("t-c3-04").hash,
    },
    {
      id: "rr-3",
      circleName: "New Dawn Traders",
      date: txBy("t-c4-03").date,
      amount: 40,
      status: "paid",
      txHash: txBy("t-c4-03").hash,
    },
    {
      id: "rr-4",
      circleName: "Kolade Family Circle",
      date: txBy("t-c2-04").date,
      amount: 100,
      status: "paid",
      txHash: txBy("t-c2-04").hash,
    },
    {
      id: "rr-5",
      circleName: "Balogun Market Ajo",
      date: txBy("t-c1-10").date,
      amount: 15.23,
      status: "paid",
      txHash: txBy("t-c1-10").hash,
    },
    {
      id: "rr-6",
      circleName: "NYSC Friends Savings",
      date: daysFromNow(-18),
      amount: 15,
      status: "late",
      txHash: sampleTxHash("late-repayment-c3-cycle3"),
    },
  ],
};

export const alerts: Alert[] = [
  {
    id: "a1",
    tone: "due",
    title: "Contribution due tomorrow",
    message: "15 RLUSD for NYSC Friends Savings — the final cycle for this circle.",
    date: daysFromNow(1),
    href: "/circles/c3",
    linkLabel: "Open circle",
  },
  {
    id: "a2",
    tone: "late",
    title: "Two members are late in Balogun Market Ajo",
    message: "Yusuf Bello and Tobi Adeyemi have not paid this cycle's 25 RLUSD.",
    date: daysFromNow(-1),
    href: "/circles/c1",
    linkLabel: "Review payments",
  },
  {
    id: "a3",
    tone: "loan",
    title: "An advance is waiting for your vote",
    message: "Ngozi Umeh requested 45 RLUSD from the Balogun Market Ajo reserve.",
    date: daysFromNow(-2),
    href: "/circles/c1/loans",
    linkLabel: "Vote now",
  },
  {
    id: "a4",
    tone: "payout",
    title: "Your payout is coming up",
    message: "You are next in NYSC Friends Savings — about 74.63 RLUSD after fees, in 4 days.",
    date: daysFromNow(4),
    href: "/circles/c3",
    linkLabel: "See timeline",
  },
];
