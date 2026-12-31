"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { normalizeDemoState, type DemoState } from "@/lib/hooks/useMockQuery";

const OPTIONS: { value: DemoState; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "slow", label: "Loading (slow)" },
  { value: "empty", label: "Empty" },
  { value: "error", label: "Error" },
];

function DemoStateSelect({ id }: { id: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = normalizeDemoState(searchParams.get("demo"));

  function handleChange(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "normal") params.delete("demo");
    else params.set("demo", next);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream/50"
      >
        <FlaskConical className="size-3" aria-hidden="true" />
        Preview state
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={current}
          onChange={(event) => handleChange(event.target.value)}
          className="h-9 w-full appearance-none rounded-xl border border-cream/15 bg-cream/10 px-3 pr-8 text-xs font-medium text-cream transition-colors hover:bg-cream/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400"
        >
          {OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-white text-ink">
              {opt.label}
            </option>
          ))}
        </select>
        <svg
          viewBox="0 0 16 16"
          className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-cream/60"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

/** Lets reviewers preview the loading, empty and error states on any app page. */
export function DemoStateControl({ id = "demo-state" }: { id?: string }) {
  return (
    <Suspense fallback={<div className="h-9" aria-hidden="true" />}>
      <DemoStateSelect id={id} />
    </Suspense>
  );
}
