import type { CSSProperties } from "react";
import { cn } from "./cn";

export interface HorizonBackdropProps {
  imageSrc?: string;
  className?: string;
  scrim?: "hero" | "workspace" | "arena";
  shootingStars?: boolean;
}

const SHOOTING_STARS = [
  { top: "8%", left: "34%", delay: "0.6s", duration: "6.4s", length: "150px", travel: "540px" },
  { top: "14%", left: "72%", delay: "2.4s", duration: "7.8s", length: "175px", travel: "620px" },
  { top: "5%", left: "92%", delay: "4.6s", duration: "6.8s", length: "130px", travel: "560px" },
  { top: "24%", left: "58%", delay: "6.1s", duration: "8.8s", length: "120px", travel: "460px" },
  { top: "18%", left: "98%", delay: "1.5s", duration: "9.6s", length: "165px", travel: "680px" },
  { top: "3%", left: "52%", delay: "8.2s", duration: "10.4s", length: "140px", travel: "520px" },
] as const;

const TWINKLE_STARS = [
  { top: "11%", left: "16%", size: "2px", delay: "0.2s", duration: "3.8s" },
  { top: "19%", left: "27%", size: "1.5px", delay: "1.4s", duration: "4.6s" },
  { top: "9%", left: "41%", size: "2px", delay: "2.1s", duration: "5.2s" },
  { top: "16%", left: "54%", size: "1.5px", delay: "0.7s", duration: "3.5s" },
  { top: "12%", left: "67%", size: "2px", delay: "1.9s", duration: "4.9s" },
  { top: "22%", left: "78%", size: "1.5px", delay: "3.1s", duration: "4.2s" },
  { top: "8%", left: "86%", size: "2px", delay: "0.9s", duration: "5.5s" },
  { top: "31%", left: "12%", size: "1.5px", delay: "2.6s", duration: "4.4s" },
  { top: "34%", left: "88%", size: "2px", delay: "1.2s", duration: "3.9s" },
  { top: "26%", left: "36%", size: "1.5px", delay: "3.4s", duration: "5.1s" },
  { top: "28%", left: "63%", size: "1.5px", delay: "0.4s", duration: "4.7s" },
  { top: "39%", left: "22%", size: "1.5px", delay: "2.3s", duration: "4.3s" },
] as const;

/**
 * Full-bleed moon.png backdrop rendered as a fixed layer with no grid lines or tile boxes.
 * Preserves the top silver glow, subtle stars, and curved horizon arc across viewports.
 */
export function HorizonBackdrop({
  imageSrc = "/moon.png",
  className,
  scrim = "hero",
  shootingStars,
}: HorizonBackdropProps) {
  const showStars = shootingStars ?? scrim === "hero";
  const overlayClass =
    scrim === "hero"
      ? "bg-[radial-gradient(ellipse_80%_55%_at_50%_40%,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.42)_100%)]"
      : scrim === "arena"
        ? "bg-[linear-gradient(180deg,rgba(0,0,0,0.62)_0%,rgba(0,0,0,0.52)_55%,rgba(0,0,0,0.38)_100%)]"
        : "bg-[linear-gradient(180deg,rgba(0,0,0,0.56)_0%,rgba(0,0,0,0.46)_60%,rgba(0,0,0,0.32)_100%)]";

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black",
        className
      )}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 bg-no-repeat"
        style={{
          backgroundImage: `url('${imageSrc}')`,
          backgroundSize: "cover",
          backgroundPosition: "center bottom",
        }}
      />
      {showStars && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {TWINKLE_STARS.map((star, idx) => (
            <span
              key={`tw-${idx}`}
              className="twinkle-star"
              style={
                {
                  top: star.top,
                  left: star.left,
                  width: star.size,
                  height: star.size,
                  "--delay": star.delay,
                  "--duration": star.duration,
                } as CSSProperties
              }
            />
          ))}
          {SHOOTING_STARS.map((star, idx) => (
            <span
              key={`ss-${idx}`}
              className="shooting-star"
              style={
                {
                  top: star.top,
                  left: star.left,
                  "--delay": star.delay,
                  "--duration": star.duration,
                  "--length": star.length,
                  "--travel": star.travel,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
      <div className={cn("absolute inset-0", overlayClass)} />
    </div>
  );
}

