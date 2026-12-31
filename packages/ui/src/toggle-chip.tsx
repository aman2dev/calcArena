import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export interface ToggleChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active: boolean;
  children: ReactNode;
  size?: "sm" | "md";
}

export function ToggleChip({
  active,
  children,
  size = "md",
  className,
  type = "button",
  ...props
}: ToggleChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35",
        active
          ? "border-white/75 bg-white text-black shadow-[0_0_16px_-6px_rgba(255,255,255,0.45)]"
          : "border-white/[0.12] bg-white/[0.03] text-white/70 hover:border-white/[0.25] hover:bg-white/[0.07] hover:text-white",
        size === "sm" && "h-8 px-2.5 text-xs",
        size === "md" && "h-9 px-3.5 text-sm",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

