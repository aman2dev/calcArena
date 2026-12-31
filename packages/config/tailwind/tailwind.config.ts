import type { Config } from "tailwindcss";

const sharedConfig: Omit<Config, "content"> = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        obsidian: "#000000",
        surface: {
          DEFAULT: "rgba(255, 255, 255, 0.035)",
          elevated: "rgba(255, 255, 255, 0.06)",
          hover: "rgba(255, 255, 255, 0.085)",
          solid: "#0b0b0e",
        },
        hairline: {
          DEFAULT: "rgba(255, 255, 255, 0.12)",
          subtle: "rgba(255, 255, 255, 0.07)",
          strong: "rgba(255, 255, 255, 0.24)",
        },
        semantic: {
          emerald: "#34d399",
          amber: "#fbbf24",
          crimson: "#f87171",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        mono: [
          "var(--font-jetbrains-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      boxShadow: {
        glass: "0 0 0 1px rgba(255,255,255,0.10), 0 18px 48px -20px rgba(0,0,0,0.85)",
        "silver-glow": "0 0 40px -8px rgba(255,255,255,0.18)",
        "pill-cta": "0 0 0 1px rgba(255,255,255,0.9), 0 8px 32px -6px rgba(255,255,255,0.28)",
      },
      borderRadius: {
        glass: "14px",
      },
      backgroundImage: {
        "glass-sheen":
          "linear-gradient(180deg, rgba(255,255,255,0.065) 0%, rgba(255,255,255,0.015) 100%)",
      },
    },
  },
  plugins: [],
};

export default sharedConfig;

