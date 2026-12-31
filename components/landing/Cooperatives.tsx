import { ArrowRight, FileCheck2, LayoutDashboard, Users, type LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { ButtonLink } from "@/components/ui/Button";
import { cooperativeBenefits, type CooperativeBenefit } from "@/lib/mock";

const ICONS: Record<CooperativeBenefit["icon"], LucideIcon> = {
  records: FileCheck2,
  users: Users,
  dashboard: LayoutDashboard,
};

export function Cooperatives() {
  return (
    <section id="cooperatives" className="py-16 sm:py-20 lg:py-24" aria-labelledby="cooperatives-heading">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:px-8">
        <figure className="relative order-last lg:order-first">
          <div
            className="absolute -inset-3 -z-10 hidden -rotate-1 rounded-[2rem] bg-forest-100/70 sm:block"
            aria-hidden="true"
          />
          <ImageSlot
            slot="cooperative"
            sizes="(min-width: 1024px) 480px, 100vw"
            className="shadow-soft"
          />
          <figcaption className="mt-3 text-xs text-ink-muted">
            One clear record for every circle your cooperative runs.
          </figcaption>
        </figure>

        <div>
          <SectionHeading
            id="cooperatives-heading"
            eyebrow="For cooperatives"
            title="Run your whole cooperative from one clear record."
            description="Market associations, unions and staff cooperatives often run several circles at once. Ahorrando gives coordinators one place to see every member and every contribution — without chasing notebooks."
          />

          <ul className="mt-8 space-y-5">
            {cooperativeBenefits.map((benefit) => {
              const Icon = ICONS[benefit.icon];
              return (
                <li key={benefit.title} className="flex items-start gap-4">
                  <span
                    className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-forest-900/8 bg-white text-forest-800 shadow-soft"
                    aria-hidden="true"
                  >
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-forest-900">{benefit.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{benefit.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="/admin" variant="primary">
              Preview the admin view
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <a
              href="#pricing"
              className="rounded-full px-4 py-2 text-sm font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-4 transition-colors hover:text-forest-600"
            >
              See cooperative plans
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
