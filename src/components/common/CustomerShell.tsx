"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { WebsiteSettings } from "@/types/domain";
import { BottomNav } from "@/components/navigation/BottomNav";
import { SocialHubModal } from "@/components/social/SocialHubModal";
import { FloatingSocialDock } from "@/components/social/FloatingSocialDock";
import { TrackingScripts } from "@/components/analytics/TrackingScripts";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { trackEvent } from "@/lib/analytics/tracker";

interface CustomerShellProps {
  settings: WebsiteSettings;
  children: React.ReactNode;
  hideFooter?: boolean;
  externalSocialOpen?: boolean;
  onExternalSocialClose?: () => void;
}

export function CustomerShell({
  settings,
  children,
  hideFooter = false,
  externalSocialOpen,
  onExternalSocialClose,
}: CustomerShellProps) {
  const [internalSocialOpen, setInternalSocialOpen] = useState(false);
  const socialOpen = Boolean(externalSocialOpen || internalSocialOpen);

  const handleCloseSocial = () => {
    setInternalSocialOpen(false);
    onExternalSocialClose?.();
  };

  return (
    <div className="relative z-10 min-h-dvh flex flex-col">
      <TrackingScripts settings={settings} />
      <BottomNav
        logoUrl={settings.logoUrl}
        onOpenSocialHub={() => setInternalSocialOpen(true)}
      />

      <main id="main-content" className={`flex-1 ${hideFooter ? "" : "pb-safe-nav md:pb-12"}`}>
        {children}
      </main>

      {!hideFooter && (
        <footer className="relative z-10 border-t border-[#B5854B]/30 bg-[#FAF6EE]/80 px-5 pt-8 pb-28 md:pb-10">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left">
              <MaxDailyLogo customLogoUrl={settings.logoUrl} className="w-24 h-auto mx-auto sm:mx-0" />
              <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-[#77583C] font-medium">
                {settings.taglinePrimary}
              </p>
              <p className="mt-1 font-editorial italic text-base text-[#163828]">
                {settings.sloganPrimary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  trackEvent("social_hub_opened", { source: "footer" });
                  setInternalSocialOpen(true);
                }}
                className="min-h-11 px-4 rounded-full bg-[#F5EFE2] border border-[#B5854B]/45 text-xs font-semibold tracking-[0.15em] text-[#141312] hover:bg-[#E9DFCE] flex items-center gap-2 transition cursor-pointer"
              >
                <CafeIcon slug="hotspot-social-tablet" size={18} />
                <span>SOCIAL HUB</span>
              </button>
              <Link
                href="/menu"
                className="min-h-11 px-4 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-semibold tracking-[0.16em] flex items-center gap-2 hover:bg-[#262422] transition"
              >
                <span>FULL MENU</span>
              </Link>
              {process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true" && (
                <Link
                  href="/admin"
                  className="min-h-11 px-3.5 rounded-full text-[11px] uppercase tracking-[0.18em] text-[#625D57] hover:text-[#141312] flex items-center transition"
                >
                  Admin
                </Link>
              )}
            </div>
          </div>

          <div className="max-w-5xl mx-auto mt-6 pt-4 border-t border-[#D4CFC7]/60 flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-[#625D57]">
            <span>{settings.establishedText}</span>
            <span>{settings.sloganSecondary}</span>
          </div>
        </footer>
      )}

      <FloatingSocialDock
        hidden={socialOpen}
        onOpen={() => {
          trackEvent("social_hub_opened", { source: "floating_dock" });
          setInternalSocialOpen(true);
        }}
      />

      <SocialHubModal isOpen={socialOpen} onClose={handleCloseSocial} settings={settings} />
    </div>
  );
}
