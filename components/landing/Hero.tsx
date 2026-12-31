import { ArrowDown, ArrowRight, Check, HandCoins, Landmark, ShieldCheck, Users } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { Amount } from "@/components/ui/Amount";

const TRUST_POINTS = [
  "Escrowed contributions",
  "Payouts on a fixed rotation",
  "5–20 members per circle",
];

const STRIP = [
  { icon: Landmark, label: "Built on the XRP Ledger" },
  { icon: HandCoins, label: "Savings held in RLUSD" },
  { icon: ShieldCheck, label: "Escrow-backed payouts" },
  { icon: Users, label: "5–20 members per circle" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute -right-28 top-4 -z-0 size-[30rem] rounded-full bg-gold-200/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-24 bottom-0 -z-0 size-80 rounded-full bg-forest-200/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="animate-rise">
          <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-forest-800/12 bg-white/75 px-3.5 py-1.5 text-xs font-medium text-forest-800 shadow-sm">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-forest-500 opacity-50" />
              <span className="relative inline-flex size-2 rounded-full bg-forest-600" />
            </span>
            Group savings on the XRP Ledger
            <span className="text-forest-800/30" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-gold-700">Testnet demo</span>
          </p>

          <h1 className="mt-6 text-balance font-display text-[2.4rem] leading-[1.04] tracking-tight text-forest-900 sm:text-5xl lg:text-[3.8rem]">
            Save together. No one can run with the money
            <span className="text-gold-400">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-ink-soft sm:text-lg">
            A digital Esusu, Ajo or ROSCA for your circle. Everyone pays on schedule, contributions sit in escrow,
            and the payout rotates automatically — so trust lives in the rules, not in one person&apos;s memory.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/circles/new" size="lg">
              Start a circle
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="#how-it-works" variant="outline" size="lg">
              See how it works
              <ArrowDown className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5 text-sm text-ink-soft">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <span
                  className="flex size-5 items-center justify-center rounded-full bg-forest-100 text-forest-700"
                  aria-hidden="true"
                >
                  <Check className="size-3" strokeWidth={2.5} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative animate-rise [animation-delay:120ms]">
          <div
            className="absolute -inset-3 -z-10 hidden rotate-2 rounded-[2.2rem] border border-gold-400/40 bg-gold-100/50 sm:block"
            aria-hidden="true"
          />
          <ImageSlot
            slot="hero"
            priority
            sizes="(min-width: 1024px) 560px, 100vw"
            className="relative shadow-soft"
          />

          <div className="absolute -bottom-6 left-5 right-5 hidden rounded-2xl border border-forest-900/8 bg-white/95 p-4 shadow-lift backdrop-blur lg:left-8 lg:right-auto lg:block lg:w-[21rem]">
            <div className="flex items-start gap-3">
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-800"
                aria-hidden="true"
              >
                <HandCoins className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Next payout · Sample circle
                  </p>
                </div>
                <div className="mt-1 flex items-end justify-between gap-2">
                  <Amount value={250} size="md" />
                  <p className="pb-4 text-right text-xs leading-tight text-ink-soft">
                    to Chinedu E.
                    <br />
                    <span className="text-ink-muted">in 5 days</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-y border-forest-900/8 bg-white/60">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-4 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:px-8">
          {STRIP.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2.5 text-sm text-ink-soft">
              <Icon className="size-[18px] shrink-0 text-forest-600" aria-hidden="true" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
