import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "./cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  mono?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, mono = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-10 w-full rounded-lg border border-white/[0.14] bg-[#0a0b0f]/80 px-3.5 text-sm text-white placeholder:text-white/35 backdrop-blur-md transition-colors focus:border-white/40 focus:outline-none focus:ring-1 focus:ring-white/25 disabled:opacity-45",
          mono && "font-mono tabular-nums tracking-wide",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

