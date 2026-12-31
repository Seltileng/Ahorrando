import type { Testimonial } from "@/lib/types";
import type { ImageKey } from "@/lib/images";

export interface StepContent {
  number: string;
  title: string;
  description: string;
  imageKey: ImageKey;
}

export const steps: StepContent[] = [
  {
    number: "01",
    title: "Create a circle",
    description:
      "Name your circle, set the contribution amount and how often it's paid, and choose how many members you need.",
    imageKey: "step1",
  },
  {
    number: "02",
    title: "Invite 5–20 members",
    description:
      "Share one link. Everyone reads the same terms and payout order before they accept.",
    imageKey: "step2",
  },
  {
    number: "03",
    title: "Contribute each cycle",
    description:
      "Members pay their share in RLUSD. Contributions stay in the circle's escrow until payout day.",
    imageKey: "step3",
  },
  {
    number: "04",
    title: "Receive your payout",
    description:
      "On payout day the pot goes to the next member in the rotation, until everyone has had a turn.",
    imageKey: "step4",
  },
];

export interface FeatureContent {
  icon: "shield" | "rotate" | "handCoins" | "badge";
  title: string;
  description: string;
  detail: string;
}

export const features: FeatureContent[] = [
  {
    icon: "shield",
    title: "Escrowed funds",
    description: "The circle's money is never sitting in one person's account.",
    detail:
      "Contributions stay in the circle's escrow until payout day, so no treasurer has to carry cash home or hold the group's savings in a personal account.",
  },
  {
    icon: "rotate",
    title: "Automatic payout rotation",
    description: "The order is agreed upfront and released on schedule.",
    detail:
      "No one has to chase the treasurer or argue about whose turn it is. Each cycle pays the next member in the rotation the group agreed to.",
  },
  {
    icon: "handCoins",
    title: "Group-approved emergency loans",
    description: "Small advances from the reserve, only when the group agrees.",
    detail:
      "A member can ask for an advance from the circle's reserve buffer. The fee is shown before anyone confirms, and nothing moves until the committee approves.",
  },
  {
    icon: "badge",
    title: "On-chain credit reputation",
    description: "A record of every on-time contribution you can carry forward.",
    detail:
      "Each circle you finish adds to a simple repayment record. It stays with you when you join your next circle or cooperative.",
  },
];

export interface PricingTier {
  id: string;
  name: string;
  price: string;
  unit: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
}

export const pricingTiers: PricingTier[] = [
  {
    id: "circle",
    name: "Circle payouts",
    price: "0.5%–1.0%",
    unit: "per payout cycle",
    description: "Charged only when a member receives their payout. The exact rate is shown before a circle starts.",
    bullets: [
      "No fee to create or join a circle",
      "No monthly charge for circles",
      "Deducted from the payout, not paid upfront",
    ],
    ctaLabel: "Start a circle",
    ctaHref: "/circles/new",
  },
  {
    id: "advance",
    name: "Emergency advances",
    price: "1.0%–2.5%",
    unit: "flat fee per advance",
    description: "Added to the advance and repaid over 1–3 cycles. The rate depends on how long you take to repay.",
    bullets: [
      "Borrow only from the circle's reserve buffer",
      "Approved by the group, not an algorithm",
      "Fee shown before you confirm",
    ],
    ctaLabel: "See an example",
    ctaHref: "/circles/c1/loans",
  },
  {
    id: "cooperative",
    name: "Cooperatives",
    price: "Contact us",
    unit: "custom plans",
    description: "For market associations, unions and large groups running several circles at once.",
    bullets: [
      "Bulk member onboarding",
      "Role-based dashboards",
      "Audit-ready report exports",
    ],
    ctaLabel: "Contact us",
    ctaHref: "mailto:hello@ahorrando.example?subject=Cooperative%20plans",
  },
];

export interface CooperativeBenefit {
  icon: "records" | "users" | "dashboard";
  title: string;
  description: string;
}

export const cooperativeBenefits: CooperativeBenefit[] = [
  {
    icon: "records",
    title: "Audit-ready records",
    description:
      "Every contribution, payout and advance is recorded the same way for every member — ready when your committee reviews the books.",
  },
  {
    icon: "users",
    title: "Bulk member management",
    description:
      "Add members in batches, assign them to circles, and keep roles and contact details in one tidy place.",
  },
  {
    icon: "dashboard",
    title: "Role-based dashboards",
    description:
      "Treasurers, committee members and ordinary members each see the view they need to do their part.",
  },
];

export const testimonials: Testimonial[] = [
  {
    quote:
      "Before, we argued over whose turn it was every payout day. Now the schedule is agreed before anyone contributes, and I can see who has paid from my phone.",
    name: "Adaeze N.",
    role: "Fabric trader, Onitsha",
    imageKey: "avatar1",
    initials: "AN",
  },
  {
    quote:
      "Our treasurer is my aunt, and she is the most honest person I know. Still, nobody could remember who paid last month. The shared record is the real relief.",
    name: "Tunde A.",
    role: "Transport union secretary, Ibadan",
    imageKey: "avatar2",
    initials: "TA",
  },
  {
    quote:
      "We started with eight friends from university. Three circles later, nobody has had to keep anyone's cash under a mattress or guess who is behind.",
    name: "Chiamaka O.",
    role: "Civil servant, Enugu",
    imageKey: "avatar3",
    initials: "CO",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    question: "What is a savings circle?",
    answer:
      "A savings circle goes by many names — Esusu, Ajo, ROSCA or partner. A group agrees on a fixed contribution and a schedule, and each cycle one member receives the whole pot. Ahorrando simply keeps the rules and the record in one place.",
  },
  {
    question: "Who holds the money?",
    answer:
      "In a live circle, contributions go to the circle's escrow on the XRP Ledger rather than a member's personal account, and a payout can only go to the member whose turn it is. In this demo, no money moves at all.",
  },
  {
    question: "What is RLUSD and why use it?",
    answer:
      "RLUSD is a stablecoin designed to stay close to the value of one US dollar. Savings circles use it so the pot keeps a steady value between contributions. Naira amounts shown in this demo are estimates at a sample rate of ₦1,600 per RLUSD.",
  },
  {
    question: "What happens if a member misses a contribution?",
    answer:
      "Their payment is marked pending, then late after the grace period. Everyone can see the status, and the group's agreed rules decide what happens next. Consistent lateness also shows up in that member's repayment record.",
  },
  {
    question: "How do emergency advances work?",
    answer:
      "A member can request a small advance from the circle's reserve buffer, up to a set share of it. They choose a repayment period of one to three cycles and see the fee before confirming. The committee votes, and funds move only after enough approvals.",
  },
  {
    question: "How much does Ahorrando cost?",
    answer:
      "Circle payouts cost between 0.5% and 1.0% of each payout, deducted when the payout is released. Emergency advances cost a flat 1.0%–2.5% depending on the repayment period. Cooperatives get a custom plan.",
  },
  {
    question: "Is this live?",
    answer:
      "No. This is a testnet demo with sample data. No wallet is connected, no real money moves, and no fees are collected.",
  },
];
