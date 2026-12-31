import { cn } from "@/lib/utils";

const sizes = {
  xs: "size-7 text-[10px]",
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-14 text-base",
};

interface AvatarProps {
  initials: string;
  name?: string;
  size?: keyof typeof sizes;
  highlight?: boolean;
  className?: string;
}

export function Avatar({ initials, name, size = "md", highlight = false, className }: AvatarProps) {
  return (
    <span
      role={name ? "img" : undefined}
      aria-label={name ? `${name}'s initials` : undefined}
      aria-hidden={name ? undefined : true}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border font-semibold tracking-wide",
        highlight
          ? "border-gold-500/40 bg-gold-100 text-gold-800"
          : "border-forest-800/10 bg-forest-50 text-forest-800",
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}
