import { BadgeCheck, HandCoins, RefreshCw, ShieldCheck, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { features, type FeatureContent } from "@/lib/mock";

const ICONS: Record<FeatureContent["icon"], LucideIcon> = {
  shield: ShieldCheck,
  rotate: RefreshCw,
  handCoins: HandCoins,
  badge: BadgeCheck,
};

export function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-forest-900 py-16 text-cream sm:py-20 lg:py-24"
      aria-labelledby="features-heading"
    >
      <div
        className="pointer-events-none absolute -right-24 top-8 size-96 rounded-full border-[32px] border-gold-400/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-28 -left-24 size-96 rounded-full bg-forest-700/50 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-8">
        <div className="relative">
          <div
            className="absolute -inset-3 -z-0 hidden rotate-[-1.5deg] rounded-[2rem] border border-gold-400/25 bg-gold-400/[0.06] sm:block"
            aria-hidden="true"
          />
          <ImageSlot
            slot="appPreview"
            tone="dark"
            sizes="(min-width: 1024px) 520px, 100vw"
            className="relative shadow-lift ring-1 ring-cream/10"
          />
          <p className="mt-3 text-xs text-cream/50">
            A look at the circle dashboard — sample data from this testnet demo.
          </p>
        </div>

        <div>
          <SectionHeading
            id="features-heading"
            tone="dark"
            eyebrow="Features"
            title="Everything a circle needs to stay fair."
            description="Built for the way savings groups already work — with the record and the rules made visible to everyone."
          />

          <ul className="mt-8 space-y-3">
            {features.map((feature) => {
              const Icon = ICONS[feature.icon];
              return (
                <li
                  key={feature.title}
                  className="flex items-start gap-4 rounded-2xl border border-cream/10 bg-cream/[0.05] p-4 transition-colors duration-200 hover:bg-cream/[0.08] sm:p-5"
                >
                  <span
                    className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gold-400 text-forest-900"
                    aria-hidden="true"
                  >
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold leading-snug text-cream">{feature.title}</h3>
                    <p className="mt-1 text-sm font-medium text-cream/85">{feature.description}</p>
                    <p className="mt-1 text-sm leading-relaxed text-cream/60">{feature.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
