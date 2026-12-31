import { Plus } from "lucide-react";

interface AccordionItem {
  question: string;
  answer: string;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  return (
    <div className="divide-y divide-forest-900/10 overflow-hidden rounded-3xl border border-forest-900/10 bg-white shadow-soft">
      {items.map((item, index) => (
        <details key={item.question} className="group" open={index === 0}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-cream/70 sm:px-7 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-lg font-semibold leading-snug text-forest-900 sm:text-xl">
              {item.question}
            </span>
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-forest-800/15 bg-cream text-forest-800 transition-transform duration-200 group-open:rotate-45"
              aria-hidden="true"
            >
              <Plus className="size-4" />
            </span>
          </summary>
          <div className="px-5 pb-6 sm:px-7">
            <p className="max-w-3xl text-[0.95rem] leading-relaxed text-ink-soft">{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
