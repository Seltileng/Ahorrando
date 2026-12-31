import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
  id,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]",
            dark ? "text-gold-300" : "text-forest-600",
          )}
        >
          <span className={cn("h-px w-6", dark ? "bg-gold-300/70" : "bg-forest-600/50")} aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          "text-balance text-3xl leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.65rem]",
          dark ? "text-cream" : "text-forest-900",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-pretty text-base leading-relaxed sm:text-lg",
            dark ? "text-cream/70" : "text-ink-soft",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
