"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { WebsiteSettings } from "@/types/domain";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CornerOrnaments, MastheadArch } from "@/components/branding/CornerOrnaments";
import { assetUrl } from "@/lib/assets";
import { trackEvent } from "@/lib/analytics/tracker";

const INTRO_SESSION_KEY = "max_daily_intro_seen_v1";

interface CinematicIntroProps {
  settings: WebsiteSettings;
}

export function CinematicIntro({ settings }: CinematicIntroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [dailyLit, setDailyLit] = useState(false);
  const [photoVisible, setPhotoVisible] = useState(false);

  useEffect(() => {
    if (!settings.introEnabled) return;
    try {
      const seen = window.sessionStorage.getItem(INTRO_SESSION_KEY);
      if (seen === "1") return;
    } catch {
      // Ignore storage guard
    }

    setVisible(true);

    if (prefersReducedMotion) {
      setDailyLit(true);
      setPhotoVisible(true);
      return;
    }

    const t1 = window.setTimeout(() => setDailyLit(true), 520);
    const t2 = window.setTimeout(() => setPhotoVisible(true), 1050);
    const autoDone = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      } catch {
        // Ignore
      }
      trackEvent("intro_completed");
      setVisible(false);
    }, Math.min(Math.max(settings.introDurationMs || 2600, 1800), 3400));

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(autoDone);
    };
  }, [settings.introEnabled, settings.introDurationMs, prefersReducedMotion]);

  const dismiss = (reason: "skip" | "enter") => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore
    }
    trackEvent(reason === "skip" ? "intro_skipped" : "intro_completed");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="max-daily-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#F5EFE2] px-6 py-7 overflow-hidden"
          role="region"
          aria-label="MAX DAILY Welcome Introduction"
        >
          {/* Subtle Real Café Photograph Wash */}
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: photoVisible ? 0.16 : 0, scale: photoVisible ? 1 : 1.04 }}
            transition={{ duration: prefersReducedMotion ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl(settings.heroImageUrl || "/images/cafe/cafe-main-interior.webp")}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#F5EFE2]/80 via-[#F5EFE2]/70 to-[#F5EFE2]/95" />
          </motion.div>

          <CornerOrnaments />

          {/* Top Bar: Instant Skip & Direct Menu Link (Never Blocks Access) */}
          <div className="relative z-10 flex items-center justify-between max-w-xl w-full mx-auto">
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#77583C]">
              {settings.establishedText}
            </span>
            <div className="flex items-center gap-2">
              <Link
                href="/menu"
                onClick={() => dismiss("skip")}
                className="min-h-11 px-3.5 rounded-full text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4B4743] hover:text-[#141312] flex items-center transition"
              >
                Menu
              </Link>
              <button
                type="button"
                onClick={() => dismiss("skip")}
                className="min-h-11 px-4 rounded-full border border-[#B5854B]/45 bg-[#FAF6EE]/85 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#141312] hover:bg-[#E9DFCE] transition cursor-pointer"
              >
                Skip
              </button>
            </div>
          </div>

          {/* Center Editorial Reveal */}
          <div className="relative z-10 max-w-md w-full mx-auto text-center my-auto py-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <MastheadArch className="w-28 h-4 mb-3" />
              <MaxDailyLogo
                customLogoUrl={settings.logoUrl}
                dailyHighlight={dailyLit}
                className="w-44 sm:w-52 h-auto mx-auto"
              />
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: dailyLit ? 1 : 0, y: dailyLit ? 0 : 8 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#77583C]">
                {settings.introEyebrow}
              </p>
              <div className="w-20 h-px bg-[#B5854B]/60 mx-auto my-3.5" />
              <p className="font-editorial italic text-2xl sm:text-3xl font-semibold text-[#163828]">
                {settings.introHeadline}
              </p>
              <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.26em] text-[#4B4743]">
                {settings.introSubheadline}
              </p>
            </motion.div>
          </div>

          {/* Bottom Primary CTA */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.45 }}
            className="relative z-10 max-w-xs w-full mx-auto flex flex-col gap-2.5 bottom-safe"
          >
            <button
              type="button"
              onClick={() => dismiss("enter")}
              className="w-full min-h-13 px-6 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-semibold uppercase tracking-[0.22em] flex items-center justify-center gap-2.5 shadow-md hover:bg-[#262422] active:scale-[0.98] transition cursor-pointer"
            >
              <span>{settings.introCtaLabel}</span>
              <ArrowRight className="w-4 h-4 text-[#B5854B]" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
