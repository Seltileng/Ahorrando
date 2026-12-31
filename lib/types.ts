export type Frequency = "weekly" | "biweekly" | "monthly";

export type PaymentStatus = "paid" | "pending" | "late";

export type CircleStatus = "active" | "forming" | "completed";

export interface Member {
  id: string;
  name: string;
  initials: string;
  role: "Member" | "Treasurer" | "Secretary";
  isCurrentUser?: boolean;
  paymentStatus: PaymentStatus;
  paidAt: string | null;
  payoutPosition: number;
  /** Total the member has contributed to this circle so far, in RLUSD. */
  totalContributed: number;
}

export interface ApprovalRule {
  approvalsRequired: number;
  approverCount: number;
  description: string;
}

export interface Circle {
  id: string;
  name: string;
  code: string;
  purpose: string;
  contributionAmount: number;
  frequency: Frequency;
  memberCount: number;
  maxMembers: number;
  currentCycle: number;
  totalCycles: number;
  /** Start of the current cycle (ISO date). */
  cycleStartDate: string;
  nextContributionDue: string;
  nextPayoutDate: string;
  /** Member ids in the agreed payout order. */
  payoutOrder: string[];
  approvalRule: ApprovalRule;
  /** Reserve buffer balance in RLUSD. */
  reserveBuffer: number;
  reserveTarget: number;
  /** Payout fee, e.g. 0.0075 = 0.75%. */
  feeRate: number;
  status: CircleStatus;
  members: Member[];
  rules: string[];
}

export interface PayoutTurn {
  position: number;
  memberId: string;
  memberName: string;
  initials: string;
  isCurrentUser: boolean;
  status: "paid" | "current" | "upcoming";
  date: string;
  amount: number;
}

export type TransactionType =
  | "contribution"
  | "payout"
  | "advance"
  | "repayment"
  | "fee";

export interface Transaction {
  id: string;
  circleId: string;
  circleName: string;
  type: TransactionType;
  amount: number;
  /** Positive = into the circle, negative = out of the circle. */
  direction: "in" | "out";
  description: string;
  memberName: string;
  date: string;
  txHash: string;
  status: "confirmed" | "pending" | "failed";
}

export type LoanStatus = "voting" | "approved" | "declined" | "repaid";

export interface LoanVote {
  approverId: string;
  approverName: string;
  initials: string;
  decision: "approve" | "decline" | "pending";
}

export interface LoanRequest {
  id: string;
  circleId: string;
  circleName: string;
  memberId: string;
  memberName: string;
  memberInitials: string;
  amount: number;
  feeRate: number;
  feeAmount: number;
  totalRepayment: number;
  cycles: number;
  reason: string;
  requestedAt: string;
  status: LoanStatus;
  approvalsRequired: number;
  votes: LoanVote[];
}

export interface RepaymentMonth {
  month: string;
  onTime: number;
  late: number;
}

export interface RepaymentRecord {
  id: string;
  circleName: string;
  date: string;
  amount: number;
  status: "paid" | "late";
  txHash: string;
}

export interface ReputationProfile {
  score: number;
  maxScore: number;
  tier: string;
  onTimePayments: number;
  latePayments: number;
  circlesCompleted: number;
  currentStreak: number;
  history: RepaymentMonth[];
  recentRepayments: RepaymentRecord[];
}

export type AlertTone = "due" | "late" | "payout" | "loan" | "info";

export interface Alert {
  id: string;
  tone: AlertTone;
  title: string;
  message: string;
  date: string;
  href?: string;
  linkLabel?: string;
}

export interface User {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  email: string;
  memberSince: string;
}

export interface CircleSummary {
  circle: Circle;
  userMember: Member;
  potPerCycle: number;
  nextPayoutToUser: {
    date: string;
    amount: number;
    netAmount: number;
    cycle: number;
  } | null;
  paidCount: number;
  lateCount: number;
}

export interface DashboardData {
  user: User;
  summaries: CircleSummary[];
  totalSaved: number;
  nextContribution: {
    circleId: string;
    circleName: string;
    amount: number;
    dueDate: string;
  } | null;
  nextPayout: {
    circleId: string;
    circleName: string;
    amount: number;
    netAmount: number;
    date: string;
    cycle: number;
  } | null;
  alerts: Alert[];
  recentActivity: Transaction[];
}

export interface MemberLoanView {
  circleName: string;
  reserveBuffer: number;
  reserveTarget: number;
  eligibleMax: number;
  feeTiers: { cycles: number; feeRate: number; label: string }[];
  requests: LoanRequest[];
  approverCount: number;
  approvalsRequired: number;
}

export type AdminMemberStatus = "active" | "pending" | "late";

export interface AdminMember {
  id: string;
  name: string;
  initials: string;
  circleName: string;
  role: "Member" | "Treasurer" | "Secretary" | "Coordinator";
  status: AdminMemberStatus;
  totalContributed: number;
  joinedAt: string;
  lastPaymentDate: string | null;
}

export interface AdminOverview {
  cooperativeName: string;
  membersCount: number;
  activeCircles: number;
  collectedThisMonth: number;
  reserveBuffers: number;
  monthlyCollections: { month: string; amount: number }[];
  members: AdminMember[];
}

export type PayoutOrderChoice = "join-order" | "random-draw" | "manual";
export type ApprovalRuleChoice = "two-of-three" | "majority" | "unanimous";

export interface NewCircleInput {
  name: string;
  purpose: string;
  amount: number;
  frequency: Frequency;
  memberCount: number;
  payoutOrder: PayoutOrderChoice;
  approvalRule: ApprovalRuleChoice;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  imageKey: "avatar1" | "avatar2" | "avatar3";
  initials: string;
}
