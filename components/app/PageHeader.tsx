import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  backHref?: string;
  backLabel?: string;
}

export function PageHeader({ eyebrow, title, description, actions, backHref, backLabel }: PageHeaderProps) {
  return (
    <div className="mb-7 sm:mb-8">
      {backHref && (
        <Link
          href={backHref}
          className="mb-4 inline-flex items-center gap-1.5 rounded-full text-sm font-medium text-ink-muted transition-colors hover:text-forest-800"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel ?? "Back"}
        </Link>
      )}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-forest-600">{eyebrow}</p>
          )}
          <h1 className="text-balance text-3xl leading-[1.1] tracking-tight text-forest-900 sm:text-4xl">
            {title}
          </h1>
          {description && (
            <div className="mt-2.5 max-w-2xl text-pretty text-sm leading-relaxed text-ink-soft sm:text-base">
              {description}
            </div>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
