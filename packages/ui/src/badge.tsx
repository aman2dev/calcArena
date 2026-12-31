import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export type BadgeTone = "neutral" | "emerald" | "amber" | "crimson" | "solid";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

export function Badge({
  tone = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        tone === "neutral" && "border-white/[0.14] bg-white/[0.06] text-white/80",
        tone === "emerald" && "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
        tone === "amber" && "border-amber-400/30 bg-amber-400/10 text-amber-300",
        tone === "crimson" && "border-red-400/30 bg-red-400/10 text-red-300",
        tone === "solid" && "border-white bg-white text-black",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

