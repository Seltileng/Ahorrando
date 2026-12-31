"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  HandCoins,
  Minus,
  PartyPopper,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { createCircle } from "@/lib/api";
import type { ApprovalRuleChoice, Frequency, PayoutOrderChoice } from "@/lib/types";
import { FREQUENCY_LABEL, formatRlusd } from "@/lib/format";
import { PageHeader } from "@/components/app/PageHeader";
import { Amount, SampleRateNote } from "@/components/ui/Amount";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3 | 4;

const STEPS: { n: Step; label: string }[] = [
  { n: 1, label: "Basics" },
  { n: 2, label: "Members & payout" },
  { n: 3, label: "Approval rule" },
  { n: 4, label: "Review" },
];

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "monthly"];

const FREQUENCY_HINT: Record<Frequency, string> = {
  weekly: "Every week",
  biweekly: "Every 2 weeks",
  monthly: "Once a month",
};

const PAYOUT_OPTIONS: { value: PayoutOrderChoice; title: string; description: string }[] = [
  {
    value: "join-order",
    title: "Join order",
    description: "The first person to join is the first to receive the pot.",
  },
  {
    value: "random-draw",
    title: "Random draw",
    description: "The payout order is shuffled fairly once the circle is full.",
  },
  {
    value: "manual",
    title: "Set it later",
    description: "You choose the payout order after everyone has joined.",
  },
];

const APPROVAL_OPTIONS: {
  value: ApprovalRuleChoice;
  title: string;
  description: string;
  badge?: string;
  icon: typeof ShieldCheck;
}[] = [
  {
    value: "two-of-three",
    title: "2 of 3 committee members",
    description: "Three members are chosen to vote on advances. Balanced and quick.",
    badge: "Recommended",
    icon: Users,
  },
  {
    value: "majority",
    title: "Majority of members",
    description: "More than half of the whole circle must approve each advance.",
    icon: HandCoins,
  },
  {
    value: "unanimous",
    title: "All other members",
    description: "Every other member has to approve before any advance is released.",
    icon: ShieldCheck,
  },
];

const PAYOUT_SHORT: Record<PayoutOrderChoice, string> = {
  "join-order": "Join order",
  "random-draw": "Random draw",
  manual: "Set later",
};

const APPROVAL_SHORT: Record<ApprovalRuleChoice, string> = {
  "two-of-three": "2 of 3 committee",
  majority: "Majority of members",
  unanimous: "All other members",
};

function RadioCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  badge,
  icon: Icon,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
  badge?: string;
  icon?: typeof ShieldCheck;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-500",
        checked
          ? "border-forest-700 bg-forest-50"
          : "border-forest-900/12 bg-white hover:border-forest-800/30 hover:bg-cream/60",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2",
          checked ? "border-forest-700" : "border-forest-900/20",
        )}
        aria-hidden="true"
      >
        {checked && <span className="size-2.5 rounded-full bg-forest-700" />}
      </span>
      {Icon && (
        <span
          className={cn(
            "hidden size-9 shrink-0 items-center justify-center rounded-xl sm:flex",
            checked ? "bg-forest-800 text-gold-300" : "bg-cream-100 text-forest-700",
          )}
          aria-hidden="true"
        >
          <Icon className="size-[18px]" />
        </span>
      )}
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-forest-900">
          {title}
          {badge && (
            <Badge variant="gold" size="sm">
              {badge}
            </Badge>
          )}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-ink-muted">{description}</span>
      </span>
    </label>
  );
}

function ReviewRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-sm text-ink-muted">{label}</dt>
      <dd className="min-w-0 text-sm text-forest-900 sm:text-right">{children}</dd>
    </div>
  );
}

export function NewCircleClient() {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>(1);
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [amountInput, setAmountInput] = useState("25");
  const [frequency, setFrequency] = useState<Frequency>("weekly");
  const [memberCount, setMemberCount] = useState(8);
  const [payoutOrder, setPayoutOrder] = useState<PayoutOrderChoice>("join-order");
  const [approvalRule, setApprovalRule] = useState<ApprovalRuleChoice>("two-of-three");
  const [errors, setErrors] = useState<{ name?: string; amount?: string; members?: string }>({});
  const [creating, setCreating] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ id: string; code: string; invitePath: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const parsedAmount = Number(amountInput);
  const safeAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;
  const potPerCycle = Math.round(safeAmount * memberCount * 100) / 100;
  const netPayout = Math.round(potPerCycle * (1 - 0.0075) * 100) / 100;

  const payoutOrderLabel = PAYOUT_OPTIONS.find((o) => o.value === payoutOrder)?.title ?? "";
  const payoutOrderDescription = PAYOUT_OPTIONS.find((o) => o.value === payoutOrder)?.description ?? "";
  const approvalOption = APPROVAL_OPTIONS.find((o) => o.value === approvalRule) ?? APPROVAL_OPTIONS[0];
  const approvalRuleDescription =
    approvalRule === "two-of-three"
      ? "2 of 3 committee members must approve an emergency advance."
      : approvalRule === "majority"
        ? `${Math.floor(memberCount / 2) + 1} of ${memberCount} members (a majority) must approve an emergency advance.`
        : `All ${memberCount - 1} other members must approve an emergency advance.`;

  function validateStep(target: Step) {
    const next: { name?: string; amount?: string; members?: string } = {};
    if (target === 1) {
      if (name.trim().length < 3) next.name = "Give your circle a name of at least 3 characters.";
      if (amountInput.trim() === "" || Number.isNaN(parsedAmount)) {
        next.amount = "Enter a contribution amount in RLUSD.";
      } else if (parsedAmount < 10) {
        next.amount = "The minimum contribution is 10 RLUSD.";
      } else if (parsedAmount > 5000) {
        next.amount = "The maximum contribution is 5,000 RLUSD.";
      }
    }
    if (target === 2) {
      if (!Number.isInteger(memberCount) || memberCount < 5 || memberCount > 20) {
        next.members = "Choose between 5 and 20 members.";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 4) {
      if (validateStep(step)) setStep((step + 1) as Step);
      return;
    }
    void handleCreate();
  }

  function goBack() {
    setErrors({});
    setSubmitError(null);
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  }

  function goToStep(target: Step) {
    setErrors({});
    setStep(target);
  }

  function changeMembers(delta: number) {
    setMemberCount((count) => Math.min(20, Math.max(5, count + delta)));
    setErrors((prev) => ({ ...prev, members: undefined }));
  }

  async function handleCreate() {
    setCreating(true);
    setSubmitError(null);
    try {
      const result = await createCircle({
        name: name.trim(),
        purpose: purpose.trim(),
        amount: safeAmount,
        frequency,
        memberCount,
        payoutOrder,
        approvalRule,
      });
      setCreated(result);
      toast("Circle created. Share the invite link to bring members in.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "We couldn't create the circle. Please try again.";
      setSubmitError(message);
      toast(message, "error");
    } finally {
      setCreating(false);
    }
  }

  function resetAll() {
    setCreated(null);
    setStep(1);
    setName("");
    setPurpose("");
    setAmountInput("25");
    setFrequency("weekly");
    setMemberCount(8);
    setPayoutOrder("join-order");
    setApprovalRule("two-of-three");
    setErrors({});
    setSubmitError(null);
    setCopied(false);
  }

  const inviteUrl = created && typeof window !== "undefined" ? `${window.location.origin}${created.invitePath}` : "";

  async function copyInvite() {
    if (!created) return;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      toast("Invite link copied to clipboard.");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast(`Share this link: ${inviteUrl}`, "info");
    }
  }

  if (created) {
    return (
      <div>
        <PageHeader
          eyebrow="Circle created"
          title="Your circle is ready to share."
          description="Send the link to the people you want in the circle. They'll see the terms before they accept."
        />
        <div className="mx-auto max-w-2xl">
          <div className="rounded-[2rem] border border-forest-900/8 bg-white p-6 text-center shadow-soft sm:p-10">
            <span
              className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-forest-50 text-forest-700"
              aria-hidden="true"
            >
              <PartyPopper className="size-8" />
            </span>
            <h2 className="mt-5 text-2xl text-forest-900 sm:text-3xl">{name.trim()} is all set.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
              Invite {memberCount - 1} more {memberCount - 1 === 1 ? "person" : "people"} to fill the circle. The
              first contribution is due once members have joined.
            </p>

            <div className="mt-6 rounded-2xl border border-dashed border-forest-800/25 bg-cream p-4 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Shareable invite link
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <div className="scrollbar-none flex min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap rounded-xl border border-forest-900/10 bg-white px-3.5 py-2.5 font-mono text-xs text-forest-900">
                  {inviteUrl}
                </div>
                <Button variant="primary" onClick={copyInvite} className="shrink-0">
                  {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                  {copied ? "Copied" : "Copy link"}
                </Button>
              </div>
              <p className="mt-2.5 text-xs text-ink-muted">
                Invite code:{" "}
                <span className="font-mono font-semibold tracking-[0.12em] text-forest-900">{created.code}</span>
              </p>
            </div>

            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row sm:flex-wrap">
              <ButtonLink href={created.invitePath}>
                Preview invite page
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href={`/circles/${created.id}`} variant="outline">
                Open circle
              </ButtonLink>
              <ButtonLink href="/dashboard" variant="ghost">
                Go to dashboard
              </ButtonLink>
            </div>

            <button
              type="button"
              onClick={resetAll}
              className="mt-5 rounded-full text-sm font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-4 transition-colors hover:text-forest-600"
            >
              Create another circle
            </button>
            <p className="mt-6 text-xs leading-relaxed text-ink-muted">
              Testnet demo: this circle lives only in this browser tab and resets when you refresh.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="New circle"
        title="Start a savings circle."
        description="Four short steps: the basics, your members, the approval rule and a final review. You can go back at any point."
      />

      <ol className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Form progress">
        {STEPS.map((item) => {
          const complete = step > item.n;
          const current = step === item.n;
          return (
            <li key={item.n}>
              <button
                type="button"
                onClick={() => complete && goToStep(item.n)}
                disabled={!complete}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-left transition-colors",
                  current && "border-forest-700 bg-white shadow-soft",
                  complete && "border-forest-900/10 bg-white/70 hover:bg-white",
                  !current && !complete && "border-forest-900/8 bg-transparent opacity-70",
                  !complete && "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    current && "bg-forest-800 text-cream",
                    complete && "bg-forest-100 text-forest-800",
                    !current && !complete && "bg-cream-200/70 text-ink-muted",
                  )}
                  aria-hidden="true"
                >
                  {complete ? <Check className="size-3.5" strokeWidth={2.6} /> : item.n}
                </span>
                <span
                  className={cn(
                    "truncate text-xs font-medium sm:text-[13px]",
                    current || complete ? "text-forest-900" : "text-ink-muted",
                  )}
                >
                  {item.label}
                </span>
                {complete && <span className="sr-only">(completed)</span>}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_21rem]">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-7"
          aria-labelledby="step-heading"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest-600">
            Step {step} of 4
          </p>

          {step === 1 && (
            <div className="mt-2">
              <h2 id="step-heading" className="text-2xl text-forest-900">
                Circle basics
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Give the circle a name and decide how much members contribute each cycle.
              </p>

              <div className="mt-6 space-y-5">
                <Field
                  label="Circle name"
                  htmlFor="circle-name"
                  error={errors.name}
                  hint="Members see this on every invite and payout."
                >
                  <Input
                    id="circle-name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="e.g. Balogun Market Ajo"
                    maxLength={48}
                    autoComplete="off"
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? "circle-name-error" : "circle-name-hint"}
                  />
                </Field>

                <Field label="What is the circle for?" htmlFor="circle-purpose" optional hint="A short line that helps members recognise it.">
                  <Input
                    id="circle-purpose"
                    value={purpose}
                    onChange={(event) => setPurpose(event.target.value)}
                    placeholder="e.g. Weekly trading float for stall owners"
                    maxLength={120}
                    autoComplete="off"
                    aria-describedby="circle-purpose-hint"
                  />
                </Field>

                <Field
                  label="Contribution per cycle"
                  htmlFor="circle-amount"
                  error={errors.amount}
                  hint="In RLUSD, between 10 and 5,000. Members pay this each cycle."
                >
                  <div className="relative">
                    <Input
                      id="circle-amount"
                      type="number"
                      inputMode="decimal"
                      min={10}
                      max={5000}
                      step="0.01"
                      value={amountInput}
                      onChange={(event) => {
                        setAmountInput(event.target.value);
                        if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                      }}
                      placeholder="25"
                      className="pr-20"
                      aria-invalid={errors.amount ? true : undefined}
                      aria-describedby={errors.amount ? "circle-amount-error" : "circle-amount-hint"}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-ink-muted">
                      RLUSD
                    </span>
                  </div>
                </Field>

                <fieldset>
                  <legend className="text-sm font-medium text-forest-900">How often do members contribute?</legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {FREQUENCIES.map((item) => {
                      const selected = frequency === item;
                      return (
                        <label
                          key={item}
                          className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-500",
                            selected
                              ? "border-forest-700 bg-forest-50"
                              : "border-forest-900/12 bg-white hover:border-forest-800/30 hover:bg-cream/60",
                          )}
                        >
                          <input
                            type="radio"
                            name="frequency"
                            value={item}
                            checked={selected}
                            onChange={() => setFrequency(item)}
                            className="sr-only"
                          />
                          <span
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                              selected ? "border-forest-700" : "border-forest-900/20",
                            )}
                            aria-hidden="true"
                          >
                            {selected && <span className="size-2.5 rounded-full bg-forest-700" />}
                          </span>
                          <span>
                            <span className="block text-sm font-medium text-forest-900">
                              {FREQUENCY_LABEL[item]}
                            </span>
                            <span className="block text-xs text-ink-muted">{FREQUENCY_HINT[item]}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="mt-2">
              <h2 id="step-heading" className="text-2xl text-forest-900">
                Members &amp; payout order
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Decide how many people you need and how the pot moves around the circle.
              </p>

              <div className="mt-6 space-y-6">
                <div>
                  <p id="member-count-label" className="text-sm font-medium text-forest-900">
                    How many members?
                  </p>
                  <div
                    className="mt-2 flex flex-wrap items-center gap-4 rounded-2xl border border-forest-900/10 bg-cream p-4"
                    role="group"
                    aria-labelledby="member-count-label"
                  >
                    <button
                      type="button"
                      onClick={() => changeMembers(-1)}
                      disabled={memberCount <= 5}
                      aria-label="Remove one member"
                      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-forest-800/20 bg-white text-forest-800 transition-colors hover:bg-forest-800/5 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="size-4" aria-hidden="true" />
                    </button>
                    <div className="min-w-28 text-center" aria-live="polite">
                      <p className="font-display text-4xl font-semibold leading-none text-forest-900 tabular-nums">
                        {memberCount}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">members, including you</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => changeMembers(1)}
                      disabled={memberCount >= 20}
                      aria-label="Add one member"
                      className="flex size-11 shrink-0 items-center justify-center rounded-full border border-forest-800/20 bg-white text-forest-800 transition-colors hover:bg-forest-800/5 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                    </button>
                    <p className="min-w-0 flex-1 basis-44 text-xs leading-relaxed text-ink-muted">
                      Circles work best with 5–20 people. You&apos;ll invite {memberCount - 1}{" "}
                      {memberCount - 1 === 1 ? "person" : "people"} after creating it.
                    </p>
                  </div>
                  {errors.members && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.members}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="text-sm font-medium text-forest-900">How is the payout order decided?</legend>
                  <div className="mt-2 space-y-2">
                    {PAYOUT_OPTIONS.map((option) => (
                      <RadioCard
                        key={option.value}
                        name="payout-order"
                        value={option.value}
                        checked={payoutOrder === option.value}
                        onChange={() => setPayoutOrder(option.value)}
                        title={option.title}
                        description={option.description}
                      />
                    ))}
                  </div>
                </fieldset>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="mt-2">
              <h2 id="step-heading" className="text-2xl text-forest-900">
                Approval rule for advances
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Emergency advances come from the circle&apos;s reserve buffer. Choose how many members must agree
                before an advance is released.
              </p>

              <fieldset className="mt-6">
                <legend className="sr-only">Approval rule</legend>
                <div className="space-y-2.5">
                  {APPROVAL_OPTIONS.map((option) => (
                    <RadioCard
                      key={option.value}
                      name="approval-rule"
                      value={option.value}
                      checked={approvalRule === option.value}
                      onChange={() => setApprovalRule(option.value)}
                      title={option.title}
                      description={option.description}
                      badge={option.badge}
                      icon={option.icon}
                    />
                  ))}
                </div>
              </fieldset>

              <div className="mt-5 rounded-2xl bg-cream px-4 py-3.5 text-xs leading-relaxed text-ink-muted">
                With the rule you chose: {approvalRuleDescription} Members will see the fee and repayment plan
                before any vote is cast.
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="mt-2">
              <h2 id="step-heading" className="text-2xl text-forest-900">
                Review your circle
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Check everything looks right. You can go back and change any step before creating the circle.
              </p>

              <div className="mt-6 rounded-2xl border border-forest-900/10 bg-cream p-5">
                <dl className="divide-y divide-forest-900/8">
                  <ReviewRow label="Circle name">
                    <span className="font-medium">{name.trim()}</span>
                  </ReviewRow>
                  <ReviewRow label="Purpose">
                    {purpose.trim() || <span className="text-ink-muted">No description added</span>}
                  </ReviewRow>
                  <ReviewRow label="Contribution">
                    <span className="inline-flex flex-col items-start gap-0.5 sm:items-end">
                      <Amount value={safeAmount} size="sm" align="right" />
                      <span className="text-xs text-ink-muted">{FREQUENCY_LABEL[frequency]}</span>
                    </span>
                  </ReviewRow>
                  <ReviewRow label="Members">
                    {memberCount} people, including you
                  </ReviewRow>
                  <ReviewRow label="Payout order">
                    <span className="font-medium">{payoutOrderLabel}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                      {payoutOrderDescription}
                    </span>
                  </ReviewRow>
                  <ReviewRow label="Approval rule">
                    <span className="font-medium">{approvalOption.title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                      {approvalRuleDescription}
                    </span>
                  </ReviewRow>
                  <ReviewRow label="Pot per cycle">
                    <span className="inline-flex flex-col items-start gap-0.5 sm:items-end">
                      <Amount value={potPerCycle} size="sm" align="right" />
                      <span className="text-xs text-ink-muted">
                        Estimated net payout {formatRlusd(netPayout)} after a 0.75% fee
                      </span>
                    </span>
                  </ReviewRow>
                </dl>
              </div>

              <p className="mt-4 rounded-2xl border border-forest-900/10 bg-white px-4 py-3.5 text-xs leading-relaxed text-ink-muted">
                Testnet demo: creating a circle doesn&apos;t connect a wallet, move money or charge a fee. Payout
                fees on a live circle are 0.5%–1.0% and are always confirmed before the circle starts.
              </p>

              {submitError && (
                <div role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800">
                  {submitError}
                </div>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 border-t border-forest-900/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={goBack} disabled={creating}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back
              </Button>
            ) : (
              <span className="hidden sm:block" aria-hidden="true" />
            )}
            <Button type="submit" loading={creating} loadingText="Creating circle…" className="sm:min-w-40">
              {step < 4 ? (step === 3 ? "Review circle" : "Continue") : "Create circle"}
              {!creating && <ArrowRight className="size-4" aria-hidden="true" />}
            </Button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-24" aria-label="Circle preview">
          <div className="rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Circle preview</p>
            <h2 className="mt-2 break-words font-display text-xl leading-snug text-forest-900">
              {name.trim() || "Your circle name"}
            </h2>
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-soft">
              {purpose.trim() || "Your short description will appear here."}
            </p>

            <dl className="mt-4 space-y-3.5 border-t border-forest-900/8 pt-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-ink-muted">Contribution</dt>
                <dd className="text-right">
                  <Amount value={safeAmount} size="sm" align="right" />
                  <span className="mt-0.5 block text-[11px] text-ink-muted">{FREQUENCY_LABEL[frequency]}</span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Members</dt>
                <dd className="font-medium text-forest-900">{memberCount} people</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="shrink-0 text-ink-muted">Pot per cycle</dt>
                <dd className="text-right">
                  <Amount value={potPerCycle} size="sm" align="right" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Payout order</dt>
                <dd className="text-right text-xs font-medium text-forest-900">{PAYOUT_SHORT[payoutOrder]}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-muted">Approval rule</dt>
                <dd className="text-right text-xs font-medium text-forest-900">{APPROVAL_SHORT[approvalRule]}</dd>
              </div>
            </dl>

            <p className="mt-4 rounded-2xl bg-cream px-3.5 py-3 text-xs leading-relaxed text-ink-muted">
              Payout fees range from 0.5% to 1.0% and are deducted from each payout. This preview assumes 0.75%.
            </p>
            <SampleRateNote className="mt-3" />
          </div>

          <p className="mt-4 px-1 text-xs leading-relaxed text-ink-muted">
            Need to change something later? Circle rules are fixed once members join, so take a moment on the
            review step.{" "}
            <Link href="/dashboard" className="font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-2">
              Back to dashboard
            </Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
