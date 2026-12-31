import { Banknote, MessageSquareWarning, NotebookPen } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ImageSlot } from "@/components/ui/ImageSlot";

const PROBLEMS = [
  {
    icon: Banknote,
    title: "One person holds the cash",
    description: "The treasurer keeps the pool at home or in a personal account. Members have no real visibility.",
  },
  {
    icon: NotebookPen,
    title: "Records get lost",
    description: "Paper ledgers, chat messages and mental math rarely agree on who paid, and when.",
  },
  {
    icon: MessageSquareWarning,
    title: "Disputes break trust",
    description: "Without a shared record, one missed contribution can turn a friend into a suspect.",
  },
];

export function Problem() {
  return (
    <section id="problem" className="py-16 sm:py-20 lg:py-24" aria-labelledby="problem-heading">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <SectionHeading
            id="problem-heading"
            eyebrow="The old way"
            title="Cash in one hand. Records in one notebook."
            description="When a treasurer holds everyone's contributions, the whole group depends on memory and goodwill. One lost notebook or a change of heart can turn a savings circle into a long argument."
          />

          <ul className="mt-8 space-y-3">
            {PROBLEMS.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="flex items-start gap-4 rounded-2xl border border-forest-900/8 bg-white p-4 shadow-soft sm:p-5"
              >
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-forest-800"
                  aria-hidden="true"
                >
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-forest-900">{title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <figure className="relative">
          <div
            className="absolute -inset-3 -z-10 hidden -rotate-1 rounded-[2rem] bg-forest-100/70 sm:block"
            aria-hidden="true"
          />
          <ImageSlot
            slot="problem"
            sizes="(min-width: 1024px) 520px, 100vw"
            className="shadow-soft"
          />
          <figcaption className="mt-3 text-xs text-ink-muted">
            The old way: one ledger, one keeper, no shared record.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
