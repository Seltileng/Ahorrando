import type {
  AdminOverview,
  ApprovalRule,
  ApprovalRuleChoice,
  Circle,
  CircleSummary,
  DashboardData,
  LoanRequest,
  Member,
  MemberLoanView,
  NewCircleInput,
  PayoutTurn,
  ReputationProfile,
  Transaction,
  User,
} from "@/lib/types";
import {
  addDays,
  adminOverview,
  alerts,
  buildPayoutTimeline,
  circles,
  daysFromNow,
  loanFeeTiers,
  loans,
  loanTotals,
  netPayout,
  potPerCycle,
  reputation,
  roundMoney,
  sampleTxHash,
  transactions,
  user,
} from "@/lib/mock";
import { FREQUENCY_DAYS } from "@/lib/format";

/**
 * Mock API layer.
 *
 * Every function is async and returns typed mock data from /lib/mock, so a real
 * API client can replace these functions without touching the UI.
 */

export interface MockRequestOptions {
  /** Return an empty result so empty states can be previewed. */
  empty?: boolean;
  /** Reject with a MockApiError so error states can be previewed. */
  fail?: boolean;
  /** Override the simulated latency in milliseconds. */
  delayMs?: number;
}

export class MockApiError extends Error {
  code: "generic" | "not_found";

  constructor(message = "Something went wrong on our side. Please try again.", code: MockApiError["code"] = "generic") {
    super(message);
    this.name = "MockApiError";
    this.code = code;
  }
}

const DEFAULT_DELAY = 450;

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function respond<T>(produce: () => T, opts: MockRequestOptions = {}): Promise<T> {
  await wait(opts.delayMs ?? DEFAULT_DELAY);
  if (opts.fail) {
    throw new MockApiError();
  }
  return produce();
}

export interface CircleDetail {
  circle: Circle;
  timeline: PayoutTurn[];
  transactions: Transaction[];
  potPerCycle: number;
  netPayoutPerCycle: number;
  feeAmountPerCycle: number;
  userMember: Member | null;
  paidCount: number;
  pendingCount: number;
  lateCount: number;
  collectedThisCycle: number;
}

/**
 * Circles created in this browser tab live in memory until refresh so the
 * invite page and circle detail page work right after creation.
 */
const runtimeCircles: Circle[] = [];

function findCircle(idOrCode: string): Circle | undefined {
  const query = idOrCode.trim();
  return (
    runtimeCircles.find((c) => c.id === query || c.code.toUpperCase() === query.toUpperCase()) ??
    circles.find((c) => c.id === query || c.code.toUpperCase() === query.toUpperCase())
  );
}

function summarise(circle: Circle): CircleSummary {
  const userMember = circle.members.find((m) => m.isCurrentUser);
  if (!userMember) {
    throw new MockApiError("You are not a member of this circle.", "not_found");
  }
  const pot = potPerCycle(circle);
  const step = FREQUENCY_DAYS[circle.frequency];
  const position = userMember.payoutPosition;

  let nextPayoutToUser: CircleSummary["nextPayoutToUser"] = null;
  if (position >= circle.currentCycle && circle.status !== "completed") {
    const date =
      position === circle.currentCycle
        ? circle.nextPayoutDate
        : addDays(circle.nextPayoutDate, (position - circle.currentCycle) * step);
    nextPayoutToUser = {
      date,
      amount: pot,
      netAmount: netPayout(circle),
      cycle: position,
    };
  }

  return {
    circle,
    userMember,
    potPerCycle: pot,
    nextPayoutToUser,
    paidCount: circle.members.filter((m) => m.paymentStatus === "paid").length,
    lateCount: circle.members.filter((m) => m.paymentStatus === "late").length,
  };
}

export async function getDashboard(opts: MockRequestOptions = {}): Promise<DashboardData> {
  return respond(() => {
    if (opts.empty) {
      return {
        user,
        summaries: [],
        totalSaved: 0,
        nextContribution: null,
        nextPayout: null,
        alerts: [],
        recentActivity: [],
      } satisfies DashboardData;
    }

    const summaries = circles.map(summarise);
    const totalSaved = summaries.reduce((sum, s) => sum + s.userMember.totalContributed, 0);

    const contributionCandidates = summaries
      .map((s) => ({
        circleId: s.circle.id,
        circleName: s.circle.name,
        amount: s.circle.contributionAmount,
        dueDate: s.circle.nextContributionDue,
      }))
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

    const payoutCandidates = summaries
      .filter((s) => s.nextPayoutToUser)
      .map((s) => ({
        circleId: s.circle.id,
        circleName: s.circle.name,
        amount: s.nextPayoutToUser!.amount,
        netAmount: s.nextPayoutToUser!.netAmount,
        date: s.nextPayoutToUser!.date,
        cycle: s.nextPayoutToUser!.cycle,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const recentActivity = transactions
      .filter((t) => t.memberName === user.name)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);

    return {
      user,
      summaries,
      totalSaved,
      nextContribution: contributionCandidates[0] ?? null,
      nextPayout: payoutCandidates[0] ?? null,
      alerts,
      recentActivity,
    } satisfies DashboardData;
  }, opts);
}

export async function getCircleDetail(idOrCode: string, opts: MockRequestOptions = {}): Promise<CircleDetail | null> {
  return respond(() => {
    if (opts.empty) return null;
    const circle = findCircle(idOrCode);
    if (!circle) return null;

    const pot = potPerCycle(circle);
    const net = netPayout(circle);
    const circleTx = transactions
      .filter((t) => t.circleId === circle.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      circle,
      timeline: buildPayoutTimeline(circle),
      transactions: circleTx,
      potPerCycle: pot,
      netPayoutPerCycle: net,
      feeAmountPerCycle: Math.round((pot - net) * 100) / 100,
      userMember: circle.members.find((m) => m.isCurrentUser) ?? null,
      paidCount: circle.members.filter((m) => m.paymentStatus === "paid").length,
      pendingCount: circle.members.filter((m) => m.paymentStatus === "pending").length,
      lateCount: circle.members.filter((m) => m.paymentStatus === "late").length,
      collectedThisCycle: circle.members
        .filter((m) => m.paymentStatus === "paid")
        .reduce((sum, m) => sum + circle.contributionAmount, 0),
    } satisfies CircleDetail;
  }, opts);
}

export interface JoinCircleView {
  circle: Circle;
  timeline: PayoutTurn[];
  potPerCycle: number;
  netPayoutPerCycle: number;
  feeAmountPerCycle: number;
}

export async function getCircleForInvite(code: string, opts: MockRequestOptions = {}): Promise<JoinCircleView | null> {
  return respond(() => {
    if (opts.empty) return null;
    const circle = findCircle(code);
    if (!circle || circle.code.toUpperCase() !== code.trim().toUpperCase()) return null;
    const pot = potPerCycle(circle);
    const net = netPayout(circle);
    return {
      circle,
      timeline: buildPayoutTimeline(circle),
      potPerCycle: pot,
      netPayoutPerCycle: net,
      feeAmountPerCycle: Math.round((pot - net) * 100) / 100,
    } satisfies JoinCircleView;
  }, opts);
}

export async function acceptInvite(code: string): Promise<{ circleId: string; joined: true }> {
  await wait(700);
  const circle = findCircle(code);
  if (!circle) throw new MockApiError("This invite link is no longer valid.", "not_found");
  return { circleId: circle.id, joined: true };
}

export async function getCircleLoans(circleId: string, opts: MockRequestOptions = {}): Promise<MemberLoanView | null> {
  return respond(() => {
    const circle = findCircle(circleId);
    if (!circle) return null;
    const base = {
      circleName: circle.name,
      reserveBuffer: circle.reserveBuffer,
      reserveTarget: circle.reserveTarget,
      eligibleMax: Math.floor(circle.reserveBuffer * 0.5),
      feeTiers: [...loanFeeTiers],
      approverCount: circle.approvalRule.approverCount,
      approvalsRequired: circle.approvalRule.approvalsRequired,
    };
    if (opts.empty) {
      return { ...base, requests: [] } satisfies MemberLoanView;
    }
    return {
      ...base,
      requests: loans
        .filter((l) => l.circleId === circle.id)
        .sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()),
    } satisfies MemberLoanView;
  }, opts);
}

export async function requestAdvance(input: {
  circleId: string;
  amount: number;
  cycles: number;
  reason: string;
}): Promise<LoanRequest> {
  await wait(800);
  const circle = findCircle(input.circleId);
  if (!circle) throw new MockApiError("We couldn't find that circle.", "not_found");
  const tier = loanFeeTiers.find((t) => t.cycles === input.cycles) ?? loanFeeTiers[0];
  const { feeAmount, totalRepayment } = loanTotals(input.amount, tier.feeRate);
  const committee = [
    ...circle.members.filter((m) => !m.isCurrentUser && (m.role === "Secretary" || m.id === "c1-m4" || m.id === "c1-m9")),
    ...circle.members.filter((m) => !m.isCurrentUser),
  ]
    .filter((m, index, arr) => arr.findIndex((x) => x.id === m.id) === index)
    .slice(0, circle.approvalRule.approverCount);

  return {
    id: `loan-${Date.now()}`,
    circleId: circle.id,
    circleName: circle.name,
    memberId: user.id,
    memberName: user.name,
    memberInitials: user.initials,
    amount: input.amount,
    feeRate: tier.feeRate,
    feeAmount,
    totalRepayment,
    cycles: input.cycles,
    reason: input.reason.trim(),
    requestedAt: new Date().toISOString(),
    status: "voting",
    approvalsRequired: circle.approvalRule.approvalsRequired,
    votes: committee.map((m) => ({
      approverId: m.id,
      approverName: m.name,
      initials: m.initials,
      decision: "pending" as const,
    })),
  };
}

export async function castVote(requestId: string, decision: "approve" | "decline"): Promise<{ requestId: string; decision: string }> {
  await wait(500);
  return { requestId, decision };
}

export interface ProfileData {
  user: User;
  reputation: ReputationProfile;
}

export async function getProfile(opts: MockRequestOptions = {}): Promise<ProfileData> {
  return respond(() => {
    if (opts.empty) {
      return {
        user,
        reputation: {
          ...reputation,
          score: 0,
          tier: "New member",
          onTimePayments: 0,
          latePayments: 0,
          circlesCompleted: 0,
          currentStreak: 0,
          history: [],
          recentRepayments: [],
        },
      } satisfies ProfileData;
    }
    return { user, reputation } satisfies ProfileData;
  }, opts);
}

export async function getAdminOverview(opts: MockRequestOptions = {}): Promise<AdminOverview> {
  return respond(() => {
    if (opts.empty) {
      return {
        ...adminOverview,
        membersCount: 0,
        activeCircles: 0,
        collectedThisMonth: 0,
        reserveBuffers: 0,
        monthlyCollections: [],
        members: [],
      } satisfies AdminOverview;
    }
    return adminOverview;
  }, opts);
}

export interface CreatedCircle {
  id: string;
  code: string;
  invitePath: string;
}

export async function createCircle(input: NewCircleInput): Promise<CreatedCircle> {
  await wait(900);
  if (input.name.trim().toLowerCase().includes("fail")) {
    throw new MockApiError("We couldn't create the circle. Please try a different name or try again.");
  }

  const letters = input.name.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().padEnd(5, "X");
  const suffix = String(Math.floor(10 + Math.random() * 89));
  const code = `${letters.slice(0, 5)}${suffix}`;
  const id = `c-${Date.now().toString(36)}`;
  const cycleDays = FREQUENCY_DAYS[input.frequency];
  const total = input.memberCount;

  const ids = Array.from({ length: total }, (_, i) => `${id}-m${i + 1}`);
  const order = [...ids];
  if (input.payoutOrder === "random-draw") {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  }

  const members: Member[] = ids.map((memberId, index) => {
    const isCreator = index === 0;
    return {
      id: memberId,
      name: isCreator ? user.name : `Invited member ${index + 1}`,
      initials: isCreator ? user.initials : "?",
      role: isCreator ? "Treasurer" : "Member",
      isCurrentUser: isCreator || undefined,
      paymentStatus: "pending",
      paidAt: null,
      payoutPosition: order.indexOf(memberId) + 1,
      totalContributed: 0,
    };
  });

  const pot = roundMoney(input.amount * total);
  const feeRate = 0.0075;
  const majority = Math.floor(total / 2) + 1;

  const approvalRules: Record<ApprovalRuleChoice, ApprovalRule> = {
    "two-of-three": {
      approvalsRequired: 2,
      approverCount: 3,
      description: "2 of 3 committee members must approve an emergency advance.",
    },
    majority: {
      approvalsRequired: majority,
      approverCount: total,
      description: `${majority} of ${total} members (a majority) must approve an emergency advance.`,
    },
    unanimous: {
      // The member requesting an advance doesn't vote on their own request,
      // so unanimous means every other member approves.
      approvalsRequired: total - 1,
      approverCount: total - 1,
      description: `All ${total - 1} other members must approve an emergency advance.`,
    },
  };

  const orderRule =
    input.payoutOrder === "join-order"
      ? "Members receive the pot in the order they join."
      : input.payoutOrder === "random-draw"
        ? "The payout order is drawn at random once the circle is full."
        : "The organiser sets the payout order after everyone joins.";

  const cadence =
    input.frequency === "weekly" ? "every week" : input.frequency === "biweekly" ? "every two weeks" : "every month";

  const circle: Circle = {
    id,
    name: input.name.trim(),
    code,
    purpose: input.purpose.trim() || "A new savings circle, just getting started.",
    contributionAmount: input.amount,
    frequency: input.frequency,
    memberCount: total,
    maxMembers: total,
    currentCycle: 1,
    totalCycles: total,
    cycleStartDate: daysFromNow(0, 9),
    nextContributionDue: daysFromNow(3, 18),
    nextPayoutDate: daysFromNow(cycleDays, 12),
    payoutOrder: order,
    approvalRule: approvalRules[input.approvalRule],
    reserveBuffer: 0,
    reserveTarget: Math.round(pot * 0.1),
    feeRate,
    status: "forming",
    members,
    rules: [
      `Contribute ${input.amount} RLUSD ${cadence}, starting once the circle is full.`,
      orderRule,
      "A contribution is marked late 24 hours after the due date.",
      approvalRules[input.approvalRule].description,
      `A ${(feeRate * 100).toFixed(2)}% fee is deducted from each payout.`,
    ],
  };

  runtimeCircles.unshift(circle);

  return {
    id,
    code,
    invitePath: `/join/${code}`,
  };
}

export interface CircleLink {
  id: string;
  name: string;
  code: string;
}

/** Lightweight list used by the app sidebar. */
export async function getMyCircles(): Promise<CircleLink[]> {
  await wait(150);
  return circles
    .filter((c) => c.members.some((m) => m.isCurrentUser))
    .map((c) => ({ id: c.id, name: c.name, code: c.code }));
}

/** Extra mock helper so every screen has a stable sample explorer URL. */
export function sampleTxLink(hash: string): string {
  return `https://testnet.xrpl.org/transactions/${hash || sampleTxHash("empty")}`;
}
