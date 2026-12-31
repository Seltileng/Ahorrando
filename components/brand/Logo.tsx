import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoMarkProps {
  className?: string;
  tone?: "dark" | "light";
}

export function LogoMark({ className, tone = "dark" }: LogoMarkProps) {
  const ring = tone === "light" ? "#FAF7F0" : "#0F3D2E";
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9 shrink-0", className)} fill="none" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r="15.5"
        stroke={ring}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="76 21.4"
        transform="rotate(-70 20 20)"
      />
      <circle cx="20" cy="20" r="5.6" fill="#E0A526" />
      <circle cx="20" cy="20" r="5.6" stroke={tone === "light" ? "#0B2D22" : "#FAF7F0"} strokeWidth="1.4" />
    </svg>
  );
}

interface LogoProps {
  href?: string;
  tone?: "dark" | "light";
  className?: string;
  markClassName?: string;
  onClick?: () => void;
}

export function Logo({ href = "/", tone = "dark", className, markClassName, onClick }: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark tone={tone} className={markClassName} />
      <span
        className={cn(
          "font-display text-[1.45rem] font-semibold leading-none tracking-tight",
          tone === "light" ? "text-cream" : "text-forest-800",
        )}
      >
        Ahorrando
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} onClick={onClick} aria-label="Ahorrando home" className="inline-flex rounded-lg">
      {content}
    </Link>
  );
}
