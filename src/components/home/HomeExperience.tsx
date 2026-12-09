"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, MapPin, Sparkles } from "lucide-react";
import type { StorefrontData } from "@/types/domain";
import { CustomerShell } from "@/components/common/CustomerShell";
import { CinematicIntro } from "@/components/intro/CinematicIntro";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CornerOrnaments, MastheadArch } from "@/components/branding/CornerOrnaments";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { InsideMaxDailySection } from "@/components/home/InsideMaxDailySection";
import {
  EditorialMarqueeBand,
  EditorialSectionReveal,
  ScrollProgressRibbon,
  TiltInteractiveCard,
} from "@/components/motion/MotionPrimitives";
import { trackEvent } from "@/lib/analytics/tracker";
import { assetUrl } from "@/lib/assets";

interface HomeExperienceProps {
  data: StorefrontData;
}

export function HomeExperience({ data }: HomeExperienceProps) {
  const { settings, products, categories, insidePosts, panels } = data;
  const [socialOpen, setSocialOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    trackEvent("homepage_visit");
  }, []);

  const featuredProducts = products
    .filter((p) => p.isFeatured && p.availability === "available")
    .slice(0, 6);
  const breakfastCount = products.filter((p) => {
    const cat = categories.find((c) => c.id === p.categoryId);
    return cat?.menuType === "breakfast";
  }).length;
  const drinksCount = products.filter((p) => {
    const cat = categories.find((c) => c.id === p.categoryId);
    return cat?.menuType === "drinks";
  }).length;

  return (
    <>
      <ScrollProgressRibbon />
      <CinematicIntro settings={settings} />

      <CustomerShell
        settings={settings}
        externalSocialOpen={socialOpen}
        onExternalSocialClose={() => setSocialOpen(false)}
      >
        {/* ═══ LIGHT-THEME LUXURY REPETITIVE-LOOP HERO (NO CUPS, MINIMAL TEXT) ═══ */}
        <section className="px-4 pt-5 pb-6 md:pt-8 max-w-5xl mx-auto">
          <div className="md:hidden text-center mb-5">
            <MastheadArch className="w-24 h-3 mb-2" />
            <MaxDailyLogo customLogoUrl={settings.logoUrl} className="w-28 h-auto mx-auto" />
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#77583C]">
              {settings.taglinePrimary}
            </p>
          </div>

          <div className="relative rounded-[28px] overflow-hidden bg-[#FAF6EE] border border-[#B5854B]/38">
            <div className="relative min-h-[420px] sm:min-h-[460px] flex flex-col justify-center p-7 sm:p-12 md:p-14">
              {/* Seamless Repetitive-Loop Atmospheric Motion Backdrop (60fps GIF-style Cinemagraph) */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: [1, 1.08, 1.03, 1],
                        x: ["0%", "-1.6%", "0.8%", "0%"],
                        y: ["0%", "-1.2%", "0.5%", "0%"],
                      }
                }
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 14, repeat: Infinity, ease: "easeInOut" }
                }
                className="pointer-events-none absolute inset-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.homeBannerImageUrl || assetUrl("/images/cafe/cafe-luxury-hero.webp")}
                  alt="MAX DAILY Sunlit Coffee Sanctuary"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </motion.div>

              {/* Ambient Breathing Sunlit Warmth Overlay (Repetitive Loop) */}
              <motion.div
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: [0.18, 0.44, 0.18], scale: [0.96, 1.06, 0.96] }
                }
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 6.5, repeat: Infinity, ease: "easeInOut" }
                }
                className="pointer-events-none absolute right-[12%] top-[14%] w-72 h-72 rounded-full bg-[#FAF6EE]/45 blur-3xl"
              />

              {/* Soft Warm-Cream Scrim on Left for Crisp Carbon Black Typography */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F5EFE2]/95 via-[#F5EFE2]/70 to-transparent" />

              {/* Minimal Luxury Editorial Stack (Preserves Slogan Unchanged) */}
              <div className="relative z-10 max-w-lg">
                <motion.p
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="font-editorial italic text-[#77583C] text-xl sm:text-2xl tracking-[0.02em]"
                >
                  {settings.sloganPrimary}
                </motion.p>

                <motion.h1
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-2.5 font-editorial font-medium text-4xl sm:text-5xl text-[#141312] leading-[1.1] tracking-[0.01em]"
                >
                  {settings.homeHeroTitle}
                </motion.h1>

                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="mt-7 flex flex-wrap items-center gap-3"
                >
                  <Link
                    href="/menu"
                    onClick={() => trackEvent("menu_opened", { source: "home_hero" })}
                    className="min-h-11 px-6 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-medium uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 hover:bg-[#262422] active:scale-[0.97] transition pill-ledger-inset"
                  >
                    <span>Explore Menu</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D6B284]" />
                  </Link>
                  <a
                    href="#inside-max-daily"
                    className="min-h-11 px-6 rounded-full bg-[#FAF6EE]/80 border border-[#141312]/45 text-[#141312] text-xs font-medium uppercase tracking-[0.18em] inline-flex items-center justify-center hover:border-[#141312] hover:bg-[#FAF6EE] active:scale-[0.97] transition"
                  >
                    Inside Max Daily
                  </a>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ KINETIC EDITORIAL MARQUEE RIBBON ═══ */}
        <EditorialMarqueeBand
          items={[
            settings.sloganPrimary,
            "Specialty Coffee",
            "Artisan Bakery & All-Day Plates",
            settings.sloganSecondary,
            "Ceremonial Matcha & Hand-Poured V60",
          ]}
        />

        {/* ═══ TWO INTERACTIVE MENU CHAPTERS (3D TILT + FLOATING CUTOUT MOTION) ═══ */}
        <section className="px-4 pt-7 pb-4 max-w-5xl mx-auto">
          <EditorialSectionReveal>
            <div className="flex items-end justify-between mb-4 px-1">
              <div>
                <h2 className="font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312]">
                  Discover Our Menus
                </h2>
              </div>
              <Link
                href="/menu"
                className="min-h-11 px-3 flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#77583C] hover:text-[#141312]"
              >
                <span>All {products.length} Items</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </EditorialSectionReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Breakfast Card */}
            <EditorialSectionReveal delay={0.05}>
              <TiltInteractiveCard intensity={5}>
                <Link
                  href="/menu?section=breakfast"
                  onClick={() => trackEvent("breakfast_selected", { source: "home" })}
                  className="group relative rounded-[26px] bg-[#FAF6EE] border border-[#B5854B]/42 p-5 sm:p-6 overflow-hidden shadow-[var(--shadow-pedestal)] hover:border-[#141312] transition flex flex-col justify-between min-h-[225px]"
                >
                  <CornerOrnaments className="w-5 h-5" />
                  <div className="relative z-10 max-w-[60%]">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#77583C]">
                      <CafeIcon slug="cat-croissants" size={16} />
                      <span>{breakfastCount} Plates</span>
                    </span>
                    <h3 className="mt-1.5 font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312]">
                      {settings.breakfastCoverTitle}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B4743] leading-relaxed">
                      {settings.breakfastCoverSubtitle}
                    </p>
                  </div>
                  <div className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#141312]">
                    <span>Open Breakfast</span>
                    <ArrowRight className="w-4 h-4 text-[#B5854B] group-hover:translate-x-1.5 transition" />
                  </div>

                  {/* Floating Animated Breakfast Plate */}
                  <motion.img
                    src={settings.breakfastCoverImageUrl || assetUrl("/images/menu/smoked-turkey-bagel.webp")}
                    alt="Smoked Turkey Bagel with Potato Wedges"
                    loading="lazy"
                    decoding="async"
                    animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                    className="w-40 sm:w-44 h-auto object-contain absolute -right-3 bottom-2 group-hover:scale-108 group-hover:-rotate-2 transition duration-300 pointer-events-none drop-shadow-md"
                  />
                </Link>
              </TiltInteractiveCard>
            </EditorialSectionReveal>

            {/* Drinks & Desserts Card */}
            <EditorialSectionReveal delay={0.12}>
              <TiltInteractiveCard intensity={5}>
                <Link
                  href="/menu?section=drinks"
                  onClick={() => trackEvent("drinks_selected", { source: "home" })}
                  className="group relative rounded-[26px] bg-[#FAF6EE] border border-[#B5854B]/42 p-5 sm:p-6 overflow-hidden shadow-[var(--shadow-pedestal)] hover:border-[#141312] transition flex flex-col justify-between min-h-[225px]"
                >
                  <CornerOrnaments className="w-5 h-5" />
                  <div className="relative z-10 max-w-[62%]">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#163828]">
                      <CafeIcon slug="cat-hot-drinks" size={16} />
                      <span>{drinksCount} Craft Pours & Sweets</span>
                    </span>
                    <h3 className="mt-1.5 font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312]">
                      {settings.drinksCoverTitle}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#4B4743] leading-relaxed">
                      {settings.drinksCoverSubtitle}
                    </p>
                  </div>
                  <div className="relative z-10 mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#141312]">
                    <span>Open Drinks</span>
                    <ArrowRight className="w-4 h-4 text-[#B5854B] group-hover:translate-x-1.5 transition" />
                  </div>

                  {/* Floating Animated Signature Cup */}
                  <motion.img
                    src={settings.drinksCoverImageUrl || assetUrl("/images/menu/ube-matcha-cloud.webp")}
                    alt="MAX DAILY Signature Drink"
                    loading="lazy"
                    decoding="async"
                    animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 4.5, delay: 0.4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-24 sm:w-28 h-auto object-contain absolute right-2 bottom-1 group-hover:scale-108 group-hover:rotate-2 transition duration-300 pointer-events-none drop-shadow-md"
                  />
                </Link>
              </TiltInteractiveCard>
            </EditorialSectionReveal>
          </div>
        </section>

        {/* ═══ FEATURED SIGNATURES RAIL (STAGGERED ITEM ANIMATIONS) ═══ */}
        {featuredProducts.length > 0 && (
          <section className="px-4 py-5 max-w-5xl mx-auto">
            <EditorialSectionReveal>
              <div className="flex items-end justify-between mb-3.5 px-1">
                <div>
                  <h2 className="font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312]">
                    Signature Selections
                  </h2>
                </div>
                <Link
                  href="/menu"
                  className="text-xs font-semibold uppercase tracking-[0.15em] text-[#77583C] hover:text-[#141312] min-h-11 flex items-center px-2"
                >
                  Swipe Deck →
                </Link>
              </div>
            </EditorialSectionReveal>

            <div className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pt-4 pb-4 -mx-4 px-5 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3">
              {featuredProducts.map((item, idx) => {
                const modelCode = `MD-${String(idx + 1).padStart(2, "0")}`;
                const tiltAngle = idx % 2 === 0 ? -2.2 : 2.2;
                return (
                  <motion.div
                    key={item.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20, rotate: tiltAngle * 1.4 }}
                    whileInView={{ opacity: 1, y: 0, rotate: tiltAngle }}
                    whileHover={prefersReducedMotion ? undefined : { rotate: 0, y: -5, scale: 1.02 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96, rotate: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="shrink-0 w-[196px] sm:w-auto snap-center"
                  >
                    <TiltInteractiveCard intensity={5} className="h-full">
                      {/* Portrait Model Showcase Card (compact on mobile, angled swipe deck) */}
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() =>
                          trackEvent("product_viewed", { slug: item.slug, source: "home_featured" })
                        }
                        className="relative h-full min-h-[252px] sm:min-h-[305px] rounded-[22px] bg-[#FAF6EE] border border-[#B5854B]/38 p-3 sm:p-4 flex flex-col justify-between hover:border-[#141312] transition studio-hairline-grid group overflow-visible"
                      >
                        {/* Top Model Code & Meta Tag */}
                        <div className="relative z-10 flex items-center justify-between gap-1.5">
                          <span className="font-mono-ledger text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.16em] text-[#77583C] bg-[#F5EFE2] px-2 py-0.5 rounded-full border border-[#B5854B]/30">
                            {modelCode}
                          </span>
                          {item.badge ? (
                            <span className="font-mono-ledger text-[8px] sm:text-[9px] font-medium uppercase tracking-[0.14em] text-[#163828] bg-[#E2EBE5] px-2 py-0.5 rounded-full">
                              {item.badge}
                            </span>
                          ) : (
                            <span className="font-mono-ledger text-[8px] sm:text-[9px] uppercase tracking-[0.14em] text-[#625D57]">
                              {item.currency}
                            </span>
                          )}
                        </div>

                        {/* Oversized Background Ghost Code + Out-of-Bounds Floating Cutout */}
                        <div className="relative h-32 sm:h-42 flex items-center justify-center my-1">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none select-none absolute font-ui font-bold text-5xl sm:text-6xl tracking-[-0.06em] text-[#141312]/[0.05]"
                          >
                            {modelCode}
                          </span>
                          <div
                            aria-hidden="true"
                            className="absolute w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#E9DFCE]/70 blur-lg group-hover:scale-125 transition duration-500"
                          />
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className="relative z-10 max-h-28 sm:max-h-40 w-auto object-contain group-hover:-translate-y-2.5 group-hover:scale-108 transition duration-300 drop-shadow-[0_14px_18px_rgba(20,19,18,0.18)]"
                          />
                        </div>

                        {/* Bottom Technical & Editorial Spec Footer */}
                        <div className="relative z-10 pt-2.5 border-t border-[#B5854B]/28 bg-[#FAF6EE]/90 backdrop-blur-xs rounded-b-xl">
                          <div className="flex items-baseline justify-between gap-1.5">
                            <h3 className="text-xs sm:text-sm font-bold text-[#141312] leading-snug line-clamp-1">
                              {item.name}
                            </h3>
                            <span className="font-mono-ledger text-[11px] sm:text-xs font-medium text-[#77583C] shrink-0">
                              {item.secondaryPrice
                                ? `${item.price}/${item.secondaryPrice}`
                                : item.price}{" "}
                              {item.currency}
                            </span>
                          </div>
                          {(item.subtitleNote || item.description) && (
                            <p className="mt-0.5 font-editorial italic text-[11px] sm:text-xs text-[#625D57] line-clamp-1">
                              {item.subtitleNote || item.description}
                            </p>
                          )}
                        </div>
                      </Link>
                    </TiltInteractiveCard>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* ═══ INSIDE MAX DAILY — NEWEST NEWS & PHOTOS (LIVE EDITABLE FROM ADMIN) ═══ */}
        <InsideMaxDailySection posts={insidePosts} settings={settings} />

        {/* ═══ CRAFT STORY, COUNTERTOP SOCIAL TABLET & VISIT ═══ */}
        <section className="px-4 py-5 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-4">
          <EditorialSectionReveal className="md:col-span-7">
            <TiltInteractiveCard intensity={3} className="h-full">
              <div className="relative h-full rounded-[26px] bg-[#FAF6EE] border border-[#B5854B]/38 p-5 sm:p-6 flex flex-col justify-between shadow-[var(--shadow-pedestal)]">
                <CornerOrnaments className="w-5 h-5" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#77583C]">
                    {panels.brand_story.eyebrow}
                  </p>
                  <h2 className="mt-1 font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312]">
                    {panels.brand_story.title}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm text-[#4B4743] leading-relaxed">
                    {panels.brand_story.body}
                  </p>

                  {panels.brand_story.highlights.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {panels.brand_story.highlights.map((h, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs font-semibold text-[#141312]">
                          <span className="w-5 h-5 rounded-full bg-[#E9DFCE] text-[#77583C] flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-[#D4CFC7]/55 flex items-center justify-between">
                  <span className="font-editorial italic text-base text-[#163828]">
                    &ldquo;{panels.brand_story.quote}&rdquo;
                  </span>
                  <Link
                    href={panels.brand_story.ctaHref || "/menu"}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#141312] hover:text-[#77583C]"
                  >
                    <span>{panels.brand_story.ctaLabel || "Explore Menu"}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B5854B]" />
                  </Link>
                </div>
              </div>
            </TiltInteractiveCard>
          </EditorialSectionReveal>

          <EditorialSectionReveal delay={0.1} className="md:col-span-5 flex flex-col gap-4">
            <TiltInteractiveCard intensity={4} className="flex-1">
              <div className="h-full rounded-[26px] bg-[#1B1511] text-[#FAF6EE] p-5 sm:p-6 border border-[#B5854B]/45 flex flex-col justify-between studio-hairline-grid-dark">
                <div>
                  <span className="inline-flex items-center gap-1.5 font-mono-ledger text-[10px] font-medium uppercase tracking-[0.18em] text-[#D6B284]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Countertop Tablet</span>
                  </span>
                  <h3 className="mt-2 font-editorial italic text-2xl font-semibold text-[#FAF6EE]">
                    {settings.socialWelcomeTitle}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#E9DFCE]/80 leading-relaxed">
                    {settings.socialWelcomeBody}
                  </p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    trackEvent("social_hub_opened", { source: "home_card" });
                    setSocialOpen(true);
                  }}
                  className="mt-5 w-full min-h-12 rounded-full bg-[#FAF6EE] text-[#141312] text-xs font-bold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#F5EFE2] transition cursor-pointer"
                >
                  <CafeIcon slug="hotspot-social-tablet" size={18} />
                  <span>Open Social Hub</span>
                </motion.button>
              </div>
            </TiltInteractiveCard>

            <TiltInteractiveCard intensity={4}>
              <Link
                href="/visit"
                className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/38 p-5 flex items-center justify-between gap-3 hover:border-[#141312] transition shadow-[var(--shadow-pedestal)]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-[#E2EBE5] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-[#163828]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#141312]">
                      Visit MAX DAILY
                    </p>
                    <p className="text-xs text-[#625D57] truncate mt-0.5">
                      {settings.businessInfoVerified
                        ? settings.addressLine1
                        : "Directions, hours & contact"}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#77583C] shrink-0" />
              </Link>
            </TiltInteractiveCard>
          </EditorialSectionReveal>
        </section>
      </CustomerShell>
    </>
  );
}
