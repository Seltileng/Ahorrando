import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Accordion } from "@/components/ui/Accordion";
import { faqs } from "@/lib/mock";

export function Faq() {
  return (
    <section
      id="faq"
      className="border-t border-forest-900/8 bg-white py-16 sm:py-20 lg:py-24"
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14 lg:px-8">
        <div>
          <SectionHeading
            id="faq-heading"
            eyebrow="FAQ"
            title="Questions people ask before they join."
            description="Still unsure? Start a sample circle and click around the demo. Nothing is real, so nothing is at risk."
          />
          <a
            href="#start"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-forest-800 underline decoration-gold-400 decoration-2 underline-offset-4 transition-colors hover:text-forest-600"
          >
            Start your own circle
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <div>
          <Accordion items={faqs} />
          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            Ahorrando is a testnet demo. Nothing here is financial advice, and no real funds are held or moved.
          </p>
        </div>
      </div>
    </section>
  );
}
