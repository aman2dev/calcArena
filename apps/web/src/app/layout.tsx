import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { AppProviders } from "@/components/app-providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CalcArena — Exam Speed Math Duels",
  description:
    "Competitive-exam speed math duel arena for SSC, Banking, Railways, and aptitude aspirants covering +, −, ×, ÷, and √x with real negative marking.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-black font-sans text-white antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

