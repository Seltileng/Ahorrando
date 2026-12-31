"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  LayoutDashboard,
  Menu,
  PlusCircle,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { DemoStateControl } from "./DemoStateControl";
import { getMyCircles, type CircleLink } from "@/lib/api";
import { user } from "@/lib/mock";
import { cn } from "@/lib/utils";

const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/circles/new", label: "Start a circle", icon: PlusCircle },
  { href: "/profile", label: "My profile", icon: UserRound },
  { href: "/admin", label: "Cooperative admin", icon: Building2 },
];

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  href,
  label,
  icon: Icon,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = isActivePath(pathname, href);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors",
        active ? "bg-cream/12 text-cream" : "text-cream/70 hover:bg-cream/[0.07] hover:text-cream",
      )}
    >
      <Icon
        className={cn("size-[18px] shrink-0", active ? "text-gold-300" : "text-cream/50 group-hover:text-cream/80")}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
      {active && <span className="ml-auto size-1.5 rounded-full bg-gold-300" aria-hidden="true" />}
    </Link>
  );
}

function SidebarBody({ idPrefix, onNavigate }: { idPrefix: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const [circleLinks, setCircleLinks] = useState<CircleLink[] | null>(null);

  useEffect(() => {
    let active = true;
    getMyCircles()
      .then((list) => {
        if (active) setCircleLinks(list);
      })
      .catch(() => {
        if (active) setCircleLinks([]);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-full flex-col">
      <nav aria-label="Main navigation">
        <p className="px-3 pb-2 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/40">
          Workspace
        </p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <NavLink href={item.href} label={item.label} icon={item.icon} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>

        <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/40">
          My circles
        </p>
        {circleLinks === null ? (
          <div className="space-y-2.5 px-3 py-2" aria-hidden="true">
            <div className="h-3 w-3/4 animate-pulse rounded-full bg-cream/10" />
            <div className="h-3 w-1/2 animate-pulse rounded-full bg-cream/10" />
            <div className="h-3 w-2/3 animate-pulse rounded-full bg-cream/10" />
          </div>
        ) : circleLinks.length === 0 ? (
          <p className="px-3 py-2 text-xs leading-relaxed text-cream/50">No circles yet.</p>
        ) : (
          <ul className="space-y-0.5">
            {circleLinks.map((circle) => {
              const active = isActivePath(pathname, `/circles/${circle.id}`);
              return (
                <li key={circle.id}>
                  <Link
                    href={`/circles/${circle.id}`}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] transition-colors",
                      active
                        ? "bg-cream/10 font-medium text-cream"
                        : "text-cream/60 hover:bg-cream/[0.06] hover:text-cream",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        active ? "bg-gold-300" : "bg-cream/25",
                      )}
                      aria-hidden="true"
                    />
                    <span className="truncate">{circle.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="mt-7 rounded-2xl border border-cream/10 bg-cream/[0.06] p-4">
        <p className="flex items-center gap-2 text-xs font-semibold text-gold-300">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-300 opacity-50" />
            <span className="relative inline-flex size-2 rounded-full bg-gold-300" />
          </span>
          Testnet demo
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-cream/60">
          Sample data only. No wallet is connected and no real money moves.
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-cream/10 bg-cream/[0.04] p-4">
        <DemoStateControl id={`demo-${idPrefix}`} />
        <p className="mt-2 text-[11px] leading-relaxed text-cream/50">
          Preview loading, empty and error states for this page.
        </p>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-cream/[0.06] p-3">
        <Avatar initials={user.initials} size="sm" highlight />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-cream">{user.name}</p>
          <p className="truncate text-xs text-cream/55">
            Treasurer · {circleLinks ? circleLinks.length : 4} circles
          </p>
        </div>
        <Link
          href="/profile"
          onClick={onNavigate}
          aria-label="Open profile"
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-cream/60 transition-colors hover:bg-cream/10 hover:text-cream"
        >
          <UserRound className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <Link
        href="/"
        onClick={onNavigate}
        className="mt-4 inline-flex items-center gap-1.5 px-1 pb-1 text-xs text-cream/60 transition-colors hover:text-cream"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to landing page
      </Link>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 30);
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="min-h-dvh bg-cream lg:flex">
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-forest-900 text-cream lg:flex"
        aria-label="Sidebar"
      >
        <div className="px-6 pb-5 pt-7">
          <Logo href="/" tone="light" />
        </div>
        <div className="scrollbar-none flex-1 overflow-y-auto px-4 pb-5">
          <SidebarBody idPrefix="desktop" />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-forest-900/10 bg-cream/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo href="/" />
        <div className="flex items-center gap-2">
          <Badge variant="gold" size="sm" className="hidden sm:inline-flex">
            Testnet demo
          </Badge>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            className="flex size-10 items-center justify-center rounded-full border border-forest-800/15 bg-white text-forest-800 transition-colors hover:bg-cream-100"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {open && (
        <div
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <div
            className="absolute inset-0 animate-fade bg-forest-950/55 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 right-0 flex w-[22rem] max-w-[88vw] animate-rise flex-col bg-forest-900 text-cream shadow-lift">
            <div className="flex items-center justify-between px-5 py-4">
              <Logo href="/" tone="light" onClick={() => setOpen(false)} />
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
                className="flex size-10 items-center justify-center rounded-full border border-cream/15 text-cream transition-colors hover:bg-cream/10"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="scrollbar-none flex-1 overflow-y-auto px-4 pb-6">
              <SidebarBody idPrefix="mobile" onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
        <div className="hidden items-center justify-between gap-4 border-b border-forest-900/10 bg-cream/80 px-8 py-3 lg:flex">
          <p className="text-xs text-ink-muted">Cooperative savings on the XRP Ledger · Testnet demo</p>
          <p className="text-xs text-ink-muted">
            Naira estimates use a <span className="font-medium text-forest-800">sample rate</span> of ₦1,600 per 1
            RLUSD
          </p>
        </div>
        <main
          id="main-content"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
        >
          {children}
        </main>
        <footer className="px-4 pb-8 text-center text-xs text-ink-muted sm:px-6 lg:px-8">
          Ahorrando testnet demo · Sample data only, no real funds move.
        </footer>
      </div>
    </div>
  );
}
