"use client";

import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./brand";
import { cn } from "./cn";

export interface NavItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavbarProps {
  items: readonly NavItem[];
  renderLink: (item: NavItem, className: string, onClick?: () => void) => ReactNode;
  brandSlot: ReactNode;
  rightSlot?: ReactNode;
  mobileExtraSlot?: ReactNode;
  className?: string;
}

export function Navbar({
  items,
  renderLink,
  brandSlot,
  rightSlot,
  mobileExtraSlot,
  className,
}: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-white/[0.08] bg-black/55 backdrop-blur-xl",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center">{brandSlot}</div>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 md:flex"
        >
          {items.map((item) => (
            <div key={item.href}>
              {renderLink(
                item,
                cn(
                  "relative inline-flex h-16 items-center text-[13.5px] font-medium transition-colors",
                  item.active
                    ? "text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-white"
                    : "text-white/55 hover:text-white"
                )
              )}
            </div>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">{rightSlot}</div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.14] bg-white/[0.04] text-white md:hidden"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.08] bg-black/95 px-4 pb-5 pt-3 backdrop-blur-2xl md:hidden">
          <div className="mb-3 flex items-center justify-between md:hidden">
            <span className="text-[11px] uppercase tracking-[0.1em] text-white/40">
              Navigate
            </span>
          </div>
          <nav className="flex flex-col gap-1">
            {items.map((item) => (
              <div key={item.href}>
                {renderLink(
                  item,
                  cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    item.active
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:bg-white/[0.05] hover:text-white"
                  ),
                  () => setOpen(false)
                )}
              </div>
            ))}
          </nav>
          {mobileExtraSlot && (
            <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.08] pt-4">
              {mobileExtraSlot}
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export { BrandMark };

