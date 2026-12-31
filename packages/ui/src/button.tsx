import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "glass" | "ghost" | "danger" | "emerald";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "glass",
      size = "md",
      fullWidth = false,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:pointer-events-none disabled:opacity-45",
          variant === "primary" &&
            "bg-white text-black shadow-[0_0_24px_-6px_rgba(255,255,255,0.4)] hover:bg-white/90 active:scale-[0.985]",
          variant === "glass" &&
            "border border-white/[0.14] bg-white/[0.05] text-white backdrop-blur-md hover:border-white/[0.28] hover:bg-white/[0.1] active:scale-[0.985]",
          variant === "ghost" &&
            "text-white/75 hover:bg-white/[0.07] hover:text-white",
          variant === "danger" &&
            "border border-red-400/30 bg-red-500/10 text-red-300 hover:border-red-400/50 hover:bg-red-500/20",
          variant === "emerald" &&
            "border border-emerald-400/30 bg-emerald-500/12 text-emerald-300 hover:border-emerald-400/50 hover:bg-emerald-500/20",
          size === "sm" && "h-8 px-3 text-xs",
          size === "md" && "h-10 px-4 text-sm",
          size === "lg" && "h-12 px-6 text-[15px]",
          size === "icon" && "h-9 w-9 p-0",
          fullWidth && "w-full",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

