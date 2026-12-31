import type { ReactNode } from "react";
import { cn } from "./cn";
import { GlassCard } from "./surface";

export interface StatCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: "emerald" | "amber" | "crimson" | "neutral";
  hint?: string;
  icon?: ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  hint,
  icon,
  className,
}: StatCardProps) {
  return (
    <GlassCard className={cn("flex flex-col gap-3 p-4 sm:p-5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-[0.08em] text-white/50">
          {label}
        </span>
        {icon && <span className="text-white/45">{icon}</span>}
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-[28px]">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "font-mono text-xs font-medium tabular-nums",
              deltaTone === "emerald" && "text-emerald-300",
              deltaTone === "amber" && "text-amber-300",
              deltaTone === "crimson" && "text-red-300",
              deltaTone === "neutral" && "text-white/55"
            )}
          >
            {delta}
          </span>
        )}
      </div>
      {hint && <p className="text-xs text-white/45">{hint}</p>}
    </GlassCard>
  );
}

