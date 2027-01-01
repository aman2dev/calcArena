"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User } from "lucide-react";
import type { ReactNode } from "react";
import {
  BrandMark,
  Button,
  HorizonBackdrop,
  Navbar,
  type NavItem,
} from "@calcarena/ui";

export interface AppShellProps {
  children: ReactNode;
  scrim?: "hero" | "workspace" | "arena";
  hideFooter?: boolean;
}

export function AppShell({
  children,
  scrim = "workspace",
  hideFooter = false,
}: AppShellProps) {
  const pathname = usePathname();

  const items: NavItem[] = [
    {
      label: "Solo Drill",
      href: "/drill",
      active: pathname === "/" || pathname.startsWith("/drill"),
    },
    {
      label: "Rooms",
      href: "/rooms",
      active: pathname.startsWith("/rooms") || pathname.startsWith("/room/"),
    },
    {
      label: "Dashboard",
      href: "/dashboard",
      active: pathname.startsWith("/dashboard"),
    },
  ];

  return (
    <div className="relative isolate flex min-h-screen flex-col text-white">
      <HorizonBackdrop imageSrc="/moon.png" scrim={scrim} />

      <Navbar
        items={items}
        brandSlot={
          <Link href="/" className="transition-opacity hover:opacity-90">
            <BrandMark />
          </Link>
        }
        renderLink={(item, className, onClick) => (
          <Link href={item.href} className={className} onClick={onClick}>
            {item.label}
          </Link>
        )}
        rightSlot={
          <>
            <Link href="/rooms?tab=join">
              <Button variant="glass" size="sm" className="h-9 px-3.5 text-[13px]">
                Join Room
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button
                variant="glass"
                size="sm"
                className="h-9 rounded-full border-white/[0.16] bg-white/[0.06] px-3.5 text-[13px]"
              >
                <User className="h-3.5 w-3.5 text-white/75" />
                Aspirant Hub
              </Button>
            </Link>
          </>
        }
        mobileExtraSlot={
          <div className="grid grid-cols-2 gap-2">
            <Link href="/rooms?tab=join">
              <Button variant="glass" size="sm" fullWidth>
                Join Room
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="primary" size="sm" fullWidth>
                Dashboard
              </Button>
            </Link>
          </div>
        }
      />

      <main className="relative z-10 flex-1">{children}</main>

      {!hideFooter && (
        <footer className="relative z-10 border-t border-white/[0.07] bg-black/40 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/40 sm:flex-row sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-white/75">CalcArena</span>
              <span className="text-white/20">·</span>
              <span>SSC · Banking · Railways · Aptitude Speed Math</span>
            </div>
            <div className="flex items-center gap-4 font-mono tabular-nums">
              <span>+ − × ÷ √</span>
              <span className="text-white/20">|</span>
              <span className="text-red-300/75">−0.25 Neg. Marking</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

