import { SectionHeading } from "@/components/ui/SectionHeading";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { steps } from "@/lib/mock";

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-y border-forest-900/8 bg-white py-16 sm:py-20 lg:py-24"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="how-it-works-heading"
          align="center"
          eyebrow="How it works"
          title="Four simple steps, one fair rotation."
          description="From the first invite to the final payout, everyone in the circle sees the same plan."
        />

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {steps.map((step) => (
            <li
              key={step.number}
              className="flex h-full flex-col rounded-3xl border border-forest-900/8 bg-cream p-4 transition-shadow duration-200 hover:shadow-soft"
            >
              <ImageSlot
                slot={step.imageKey}
                sizes="(min-width: 1024px) 270px, (min-width: 640px) 45vw, 100vw"
                className="rounded-2xl"
              />
              <div className="flex flex-1 flex-col px-1.5 pb-2 pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-700">
                  Step {step.number}
                </p>
                <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug text-forest-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
