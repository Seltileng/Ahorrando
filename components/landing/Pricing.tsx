import { Check } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { pricingTiers } from "@/lib/mock";
import { cn } from "@/lib/utils";

export function Pricing() {
  return (
    <section
      id="pricing"
      className="border-y border-forest-900/8 bg-white py-16 sm:py-20 lg:py-24"
      aria-labelledby="pricing-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="pricing-heading"
          align="center"
          eyebrow="Pricing"
          title="Simple fees, taken from the payout — never upfront."
          description="Sample fee ranges for the testnet demo. No fee is collected here, and every charge is shown before you confirm."
        />

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
          {pricingTiers.map((tier, index) => {
            const highlighted = index === 0;
            return (
              <article
                key={tier.id}
                className={cn(
                  "flex h-full flex-col rounded-3xl p-6 sm:p-7",
                  highlighted
                    ? "relative overflow-hidden bg-forest-900 text-cream shadow-lift"
                    : "border border-forest-900/10 bg-cream shadow-soft",
                )}
              >
                {highlighted && (
                  <div
                    className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full border-[22px] border-gold-400/15"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex flex-1 flex-col">
                  <p
                    className={cn(
                      "text-xs font-semibold uppercase tracking-[0.16em]",
                      highlighted ? "text-gold-300" : "text-forest-600",
                    )}
                  >
                    {tier.name}
                  </p>
                  <p
                    className={cn(
                      "mt-4 font-display text-4xl font-semibold tracking-tight sm:text-[2.6rem]",
                      highlighted ? "text-cream" : "text-forest-900",
                    )}
                  >
                    {tier.price}
                  </p>
                  <p className={cn("mt-1 text-sm", highlighted ? "text-cream/65" : "text-ink-muted")}>{tier.unit}</p>
                  <p
                    className={cn(
                      "mt-5 text-sm leading-relaxed",
                      highlighted ? "text-cream/75" : "text-ink-soft",
                    )}
                  >
                    {tier.description}
                  </p>

                  <ul
                    className={cn(
                      "mt-6 space-y-3 border-t pt-6 text-sm",
                      highlighted ? "border-cream/10" : "border-forest-900/8",
                    )}
                  >
                    {tier.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
                            highlighted ? "bg-gold-400 text-forest-900" : "bg-forest-100 text-forest-700",
                          )}
                          aria-hidden="true"
                        >
                          <Check className="size-3" strokeWidth={2.5} />
                        </span>
                        <span className={highlighted ? "text-cream/85" : "text-ink-soft"}>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-1 items-end">
                    <ButtonLink
                      href={tier.ctaHref}
                      variant={highlighted ? "secondary" : "outline"}
                      fullWidth
                      className="mt-auto"
                    >
                      {tier.ctaLabel}
                    </ButtonLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-ink-muted">
          Fees are charged in RLUSD. Naira estimates across this site use a sample rate of ₦1,600 per 1 RLUSD. This
          testnet demo collects no fees and moves no real money.
        </p>
      </div>
    </section>
  );
}
