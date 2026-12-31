"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#cooperatives", label: "For Cooperatives" },
  { href: "#pricing", label: "Pricing" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-forest-900/8 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
        <Logo href="/" />

        <nav aria-label="Landing navigation" className="hidden items-center gap-0.5 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-forest-800/5 hover:text-forest-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href="/circles/new" size="md" className="hidden sm:inline-flex">
            Start a circle
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="landing-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex size-10 items-center justify-center rounded-full border border-forest-800/15 bg-white/70 text-forest-800 transition-colors hover:bg-white lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="landing-mobile-menu"
          className="animate-fade border-t border-forest-900/8 bg-cream px-4 pb-5 pt-3 shadow-soft lg:hidden"
        >
          <nav aria-label="Mobile landing navigation" className="flex flex-col">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-[0.95rem] font-medium text-forest-900 transition-colors hover:bg-forest-800/5"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="rounded-xl px-3 py-3 text-[0.95rem] font-medium text-forest-900 transition-colors hover:bg-forest-800/5"
            >
              Preview the app
            </Link>
          </nav>
          <ButtonLink href="/circles/new" size="lg" fullWidth className="mt-3" onClick={() => setOpen(false)}>
            Start a circle
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
          <p className="mt-3 text-center text-xs text-ink-muted">Testnet demo · no wallet or real money needed</p>
        </div>
      )}
    </header>
  );
}
