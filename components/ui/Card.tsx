import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export function Card({ className, padded = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-forest-900/8 bg-white shadow-soft",
        padded && "p-5 sm:p-6",
        className,
      )}
      {...props}
    />
  );
}
