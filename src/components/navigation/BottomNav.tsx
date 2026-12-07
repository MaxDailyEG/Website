"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { trackEvent } from "@/lib/analytics/tracker";

interface BottomNavProps {
  logoUrl?: string;
  onOpenSocialHub?: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "HOME", icon: "nav-home", match: "home" },
  { href: "/menu", label: "MENU", icon: "nav-menu", match: "menu" },
  { href: "/#inside-max-daily", label: "INSIDE", icon: "hotspot-brand-story", match: "inside" },
  { href: "/visit", label: "VISIT", icon: "nav-visit", match: "visit" },
] as const;

export function BottomNav({ logoUrl, onOpenSocialHub }: BottomNavProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const isActive = (match: string) => {
    if (match === "home") return pathname === "/";
    if (match === "menu") return pathname.startsWith("/menu") || pathname.startsWith("/product");
    if (match === "visit") return pathname.startsWith("/visit");
    return false;
  };

  return (
    <>
      {/* Desktop Editorial Top Bar */}
      <header className="hidden md:block sticky top-0 z-40 bg-[#FAF6EE]/92 backdrop-blur-md border-b border-[#B5854B]/30">
        <div className="max-w-6xl mx-auto px-6 h-18 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 py-2 group" aria-label="MAX DAILY Home">
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <MaxDailyLogo customLogoUrl={logoUrl} className="w-22 h-auto" />
            </motion.div>
            <span className="hidden lg:inline-block h-6 w-px bg-[#B5854B]/35" />
            <span className="hidden lg:inline-block text-[11px] uppercase tracking-[0.24em] text-[#77583C] font-medium">
              Specialty Coffee · Artisan Bakery
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.match);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => trackEvent("navigation_clicked", { destination: item.href })}
                  className={`relative min-h-11 px-4 rounded-full flex items-center gap-2 text-xs font-semibold tracking-[0.18em] transition ${
                    active ? "text-[#FAF6EE]" : "text-[#141312] hover:bg-[#E9DFCE]/70"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#141312] -z-10"
                    />
                  )}
                  <CafeIcon
                    slug={item.icon}
                    size={18}
                    className={active ? "brightness-0 invert" : ""}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {onOpenSocialHub && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  trackEvent("social_hub_opened", { source: "header" });
                  onOpenSocialHub();
                }}
                className="ml-2 min-h-11 px-4 rounded-full border border-[#B5854B]/60 bg-[#F5EFE2] text-[#141312] hover:bg-[#E9DFCE] text-xs font-semibold tracking-[0.15em] flex items-center gap-2 transition cursor-pointer"
              >
                <CafeIcon slug="hotspot-social-tablet" size={18} />
                <span>SOCIAL HUB</span>
              </motion.button>
            )}
          </nav>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation (44-48px+ touch targets & spring active indicator) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-md border-t border-[#B5854B]/35 shadow-[0_-8px_28px_rgba(20,19,18,0.09)] bottom-safe"
      >
        <div className="grid grid-cols-4 h-[68px] max-w-lg mx-auto px-2">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.match);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => trackEvent("navigation_clicked", { destination: item.href })}
                className="relative flex flex-col items-center justify-center gap-1 min-h-12 rounded-xl transition active:scale-95"
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-top-bar"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    aria-hidden="true"
                    className="absolute top-0 w-9 h-[2.5px] rounded-b-full bg-[#B5854B]"
                  />
                )}
                <span
                  className={`relative flex items-center justify-center w-10 h-7 rounded-full transition ${
                    active ? "bg-[#E9DFCE]" : ""
                  }`}
                >
                  <CafeIcon slug={item.icon} size={21} />
                </span>
                <span
                  className={`text-[10px] tracking-[0.18em] ${
                    active ? "font-bold text-[#141312]" : "font-medium text-[#625D57]"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
