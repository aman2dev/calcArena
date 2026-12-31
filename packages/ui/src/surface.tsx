import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: "default" | "elevated" | "interactive" | "subtle";
  padded?: boolean;
}

export function GlassCard({
  children,
  className,
  variant = "default",
  padded = true,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-glass border backdrop-blur-xl transition-colors duration-200",
        variant === "default" &&
          "border-white/[0.12] bg-[#08090c]/65 shadow-[0_18px_48px_-24px_rgba(0,0,0,0.9)]",
        variant === "elevated" &&
          "border-white/[0.16] bg-[#0c0d11]/75 shadow-[0_0_0_1px_rgba(255,255,255,0.03),0_24px_60px_-22px_rgba(0,0,0,0.92)]",
        variant === "interactive" &&
          "border-white/[0.12] bg-[#08090c]/60 hover:border-white/[0.24] hover:bg-white/[0.06]",
        variant === "subtle" &&
          "border-white/[0.08] bg-white/[0.025]",
        padded && "p-5 sm:p-6",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

