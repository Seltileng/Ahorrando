import { ArrowRight, LayoutDashboard } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export function FinalCta() {
  return (
    <section id="start" className="py-16 sm:py-20 lg:py-24" aria-labelledby="final-cta-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-forest-900 px-6 py-12 text-cream shadow-lift sm:px-12 sm:py-16 lg:px-16">
          <div
            className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full border-[28px] border-gold-400/15"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-forest-700/50 blur-2xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
              Ready when your circle is
            </p>
            <h2
              id="final-cta-heading"
              className="mt-4 text-balance font-display text-3xl leading-[1.08] tracking-tight text-cream sm:text-4xl lg:text-5xl"
            >
              Your circle already has trust. Give it a fair way to save.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-relaxed text-cream/70 sm:text-base">
              Set up a circle in a few minutes, or explore the sample dashboard first. This is a testnet demo — no
              wallet and no real money needed.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/circles/new" variant="secondary" size="lg">
                Start a circle
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/dashboard" variant="outline-light" size="lg">
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Preview the dashboard
              </ButtonLink>
            </div>
            <p className="mt-5 text-xs text-cream/50">
              No wallet needed · Sample data only · Testnet demo
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
