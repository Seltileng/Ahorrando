import { SectionHeading } from "@/components/ui/SectionHeading";
import { ImageSlot } from "@/components/ui/ImageSlot";
import { Badge } from "@/components/ui/Badge";
import { testimonials } from "@/lib/mock";

export function Community() {
  return (
    <section id="community" className="py-16 sm:py-20 lg:py-24" aria-labelledby="community-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="community-heading"
          align="center"
          eyebrow="Community"
          title="Built for circles that already trust each other."
          description="Three illustrative stories from the kinds of groups Ahorrando is designed for. These are personas, not real customers."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex h-full flex-col rounded-3xl border border-forest-900/8 bg-white p-6 shadow-soft"
            >
              <div className="flex items-center gap-3">
                <ImageSlot
                  slot={testimonial.imageKey}
                  compact
                  sizes="80px"
                  className="rounded-2xl"
                />
                <figcaption className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-forest-900">{testimonial.name}</p>
                  <p className="mt-0.5 text-xs leading-snug text-ink-muted">{testimonial.role}</p>
                </figcaption>
                <Badge variant="gold" size="sm" className="self-start">
                  Illustrative
                </Badge>
              </div>

              <blockquote className="mt-5 flex-1">
                <p className="font-display text-[1.05rem] leading-snug text-forest-900">
                  <span className="mr-1 text-gold-500" aria-hidden="true">
                    &ldquo;
                  </span>
                  {testimonial.quote}
                  <span className="ml-0.5 text-gold-500" aria-hidden="true">
                    &rdquo;
                  </span>
                </p>
              </blockquote>
            </figure>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-ink-muted">
          Illustrative personas only — not real members, and no user numbers are claimed.
        </p>
      </div>
    </section>
  );
}
