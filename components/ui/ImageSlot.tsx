import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { images, type ImageKey } from "@/lib/images";
import { cn } from "@/lib/utils";

interface ImageSlotProps {
  slot: ImageKey;
  className?: string;
  /** Compact variant for small slots such as avatars. */
  compact?: boolean;
  tone?: "light" | "dark";
  priority?: boolean;
  sizes?: string;
}

/**
 * Shows a clearly marked dashed placeholder with the recommended filename and
 * size. As soon as `src` is set for the slot in lib/images.ts it renders a
 * next/image instead, keeping the same aspect ratio.
 */
export function ImageSlot({
  slot,
  className,
  compact = false,
  tone = "light",
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: ImageSlotProps) {
  const image = images[slot];
  const aspectRatio = `${image.width} / ${image.height}`;

  const widthClass = compact ? "w-20 shrink-0" : "w-full";

  if (image.src) {
    return (
      <div
        className={cn("relative overflow-hidden rounded-3xl bg-cream-100", widthClass, className)}
        style={{ aspectRatio }}
      >
        <Image src={image.src} alt={image.alt} fill priority={priority} sizes={sizes} className="object-cover" />
      </div>
    );
  }

  const dark = tone === "dark";

  return (
    <div
      role="img"
      aria-label={`Image placeholder for ${image.label}, recommended size ${image.width} by ${image.height}. ${image.description}.`}
      title={`Placeholder: ${image.label} (${image.width} × ${image.height})`}
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed text-center",
        widthClass,
        dark
          ? "border-cream/25 bg-forest-800 bg-dot-grid-light text-cream"
          : "border-forest-800/25 bg-cream-100 bg-dot-grid text-forest-800",
        className,
      )}
      style={{ aspectRatio }}
    >
      {!compact && (
        <span
          className={cn(
            "absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]",
            dark ? "bg-forest-950/70 text-cream/85" : "bg-white/80 text-forest-800/80",
          )}
        >
          <span className={cn("size-1.5 rounded-full", dark ? "bg-gold-300" : "bg-gold-500")} aria-hidden="true" />
          Image placeholder
        </span>
      )}

      <span
        className={cn(
          "flex items-center justify-center rounded-2xl",
          compact ? "mb-1 size-6" : "mb-3 size-11",
          dark ? "bg-cream/10 text-cream/85" : "bg-white/75 text-forest-700",
        )}
        aria-hidden="true"
      >
        <ImageIcon className={compact ? "size-3.5" : "size-5"} strokeWidth={1.8} />
      </span>

      <span
        className={cn(
          "max-w-full break-words px-1 font-semibold",
          compact ? "text-[10px] leading-tight" : "text-sm sm:text-base",
        )}
      >
        {image.label}
      </span>
      <span
        className={cn(
          "mt-0.5 font-medium tabular-nums",
          compact ? "text-[9px] opacity-70" : "text-xs opacity-75",
        )}
      >
        {image.width} × {image.height}
      </span>
      {!compact && (
        <span className={cn("mt-1.5 hidden max-w-[30ch] text-xs sm:block", dark ? "text-cream/65" : "text-forest-800/65")}>
          {image.description}
        </span>
      )}
    </div>
  );
}
