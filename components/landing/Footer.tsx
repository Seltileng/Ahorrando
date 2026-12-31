import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/Badge";

const PRODUCT_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

const APP_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/circles/new", label: "Start a circle" },
  { href: "/join/BALOG5", label: "Sample invite" },
  { href: "/profile", label: "Profile & reputation" },
  { href: "/admin", label: "Cooperative admin" },
];

const COOP_LINKS = [
  { href: "#cooperatives", label: "For cooperatives" },
  { href: "/admin", label: "Admin preview" },
  { href: "mailto:hello@ahorrando.example?subject=Cooperative%20plans", label: "Contact us" },
];

export function Footer() {
  return (
    <footer className="bg-forest-950 pb-8 pt-14 text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo href="/" tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">
              A cooperative savings app for Esusu, Ajo and ROSCA groups — built on the XRP Ledger.
            </p>
            <Badge variant="on-dark" className="mt-4">
              <span className="size-1.5 rounded-full bg-gold-300" aria-hidden="true" />
              Testnet demo · sample data only
            </Badge>
          </div>

          <FooterColumn title="Product" links={PRODUCT_LINKS} />
          <FooterColumn title="Explore the app" links={APP_LINKS} />
          <FooterColumn title="Cooperatives" links={COOP_LINKS} />
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-cream/10 pt-6 text-xs leading-relaxed text-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Ahorrando. Testnet demo — no real funds, no fees, no live wallets.</p>
          <p>Naira estimates use a sample rate of ₦1,600 per 1 RLUSD.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-cream/45">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.label}>
            {link.href.startsWith("mailto:") ? (
              <a href={link.href} className="text-sm text-cream/70 transition-colors hover:text-cream">
                {link.label}
              </a>
            ) : link.href.startsWith("#") ? (
              <a href={link.href} className="text-sm text-cream/70 transition-colors hover:text-cream">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="text-sm text-cream/70 transition-colors hover:text-cream">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
