import { cn } from "./cn";

export interface BrandMarkProps {
  className?: string;
  compact?: boolean;
}

export function BrandMark({ className, compact = false }: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-black shadow-[0_0_20px_-4px_rgba(255,255,255,0.45)]"
        aria-hidden="true"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="2"
            y="2"
            width="12"
            height="12"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M5 5.75H7.25M6.125 4.625V6.875M9 5.75H11M5 10.25H7M9 9.5L11 11M11 9.5L9 11"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-white">
          CalcArena
        </span>
      )}
    </span>
  );
}

