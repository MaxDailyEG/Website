"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, LayoutGrid, Layers, List, Search, X } from "lucide-react";
import type { MenuSectionType, Product, StorefrontData } from "@/types/domain";
import { CustomerShell } from "@/components/common/CustomerShell";
import { BottomSheet } from "@/components/common/BottomSheet";
import { CornerOrnaments, MastheadArch } from "@/components/branding/CornerOrnaments";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { FloatingMenuDeck } from "@/components/menu/FloatingMenuDeck";
import { ProductDetailContent } from "@/components/products/ProductDetailContent";
import {
  AnimatedGoldDivider,
  ScrollProgressRibbon,
  TiltInteractiveCard,
} from "@/components/motion/MotionPrimitives";
import { trackEvent } from "@/lib/analytics/tracker";
import { assetUrl } from "@/lib/assets";

type MenuViewMode = "deck" | "editorial" | "list";

interface MenuExperienceProps {
  data: StorefrontData;
}

export function MenuExperience({ data }: MenuExperienceProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();
  const { settings, categories, products, extras } = data;

  const sectionParam = searchParams.get("section");
  const initialSection: MenuSectionType | null =
    sectionParam === "breakfast" || sectionParam === "drinks" ? sectionParam : null;

  const [activeSection, setActiveSection] = useState<MenuSectionType | null>(initialSection);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [viewMode, setViewMode] = useState<MenuViewMode>("editorial");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [deckIndex, setDeckIndex] = useState(0);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    trackEvent("menu_opened");
  }, []);

  useEffect(() => {
    if (sectionParam === "breakfast" || sectionParam === "drinks") {
      setActiveSection(sectionParam);
      setSelectedCategoryId("all");
      setDeckIndex(0);
    } else if (!sectionParam) {
      setActiveSection(null);
    }
  }, [sectionParam]);

  const selectChapter = (section: MenuSectionType | null) => {
    setActiveSection(section);
    setSelectedCategoryId("all");
    setSearchQuery("");
    setDeckIndex(0);
    if (section === "breakfast") trackEvent("breakfast_selected", { source: "menu_cover" });
    if (section === "drinks") trackEvent("drinks_selected", { source: "menu_cover" });
    router.replace(section ? `/menu?section=${section}` : "/menu", { scroll: false });
  };

  const sectionCategories = useMemo(() => {
    if (!activeSection) return [];
    return categories
      .filter((c) => c.menuType === activeSection && c.isActive)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, activeSection]);

  const orderedChapterProducts = useMemo(() => {
    const ordered: Product[] = [];
    for (const cat of sectionCategories) {
      const items = products
        .filter((p) => p.categoryId === cat.id && p.availability !== "hidden")
        .sort((a, b) => a.sortOrder - b.sortOrder);
      ordered.push(...items);
    }
    return ordered;
  }, [sectionCategories, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedChapterProducts.filter((p) => {
      const catOk = selectedCategoryId === "all" || p.categoryId === selectedCategoryId;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.subtitleNote && p.subtitleNote.toLowerCase().includes(q))
      );
    });
  }, [orderedChapterProducts, selectedCategoryId, searchQuery]);

  const deckProducts = searchQuery.trim() ? filteredProducts : orderedChapterProducts;

  const handleCategorySelect = (catId: string) => {
    setSelectedCategoryId(catId);
    trackEvent("category_selected", { categoryId: catId });
    if (catId === "all") {
      setDeckIndex(0);
    } else {
      const firstIdx = deckProducts.findIndex((p) => p.categoryId === catId);
      if (firstIdx >= 0) setDeckIndex(firstIdx);
    }
  };

  const handleDeckIndexChange = (nextIdx: number) => {
    setDeckIndex(nextIdx);
    const nextProd = deckProducts[nextIdx];
    if (nextProd && selectedCategoryId !== "all" && nextProd.categoryId !== selectedCategoryId) {
      setSelectedCategoryId(nextProd.categoryId);
    }
  };

  const activeDeckCategoryPill =
    viewMode === "deck" && !searchQuery.trim() && selectedCategoryId === "all"
      ? deckProducts[deckIndex]?.categoryId || "all"
      : selectedCategoryId;

  const breakfastCategoriesCount = categories.filter((c) => c.menuType === "breakfast" && c.isActive).length;
  const drinksCategoriesCount = categories.filter((c) => c.menuType === "drinks" && c.isActive).length;
  const breakfastItemsCount = products.filter((p) =>
    categories.some((c) => c.id === p.categoryId && c.menuType === "breakfast" && c.isActive)
  ).length;
  const drinksItemsCount = products.filter((p) =>
    categories.some((c) => c.id === p.categoryId && c.menuType === "drinks" && c.isActive)
  ).length;

  const activeDrinksExtras = extras.filter((e) => e.applicableTo === "drinks" && e.isActive);

  return (
    <CustomerShell settings={settings}>
      <ScrollProgressRibbon />

      <div className="max-w-5xl mx-auto px-4 pt-5 pb-8">
        {/* ═══ TWO-CHAPTER EDITORIAL LANDING COVER (When no section chosen yet) ═══ */}
        {!activeSection ? (
          <div>
            <div className="text-center max-w-md mx-auto mb-7">
              <MastheadArch className="w-28 h-3.5 mb-2" />
              <MaxDailyLogo customLogoUrl={settings.logoUrl} className="w-28 h-auto mx-auto" />
              <p className="mt-2 font-mono-ledger text-[10px] font-medium uppercase tracking-[0.22em] text-[#77583C]">
                {settings.taglinePrimary}
              </p>
              <AnimatedGoldDivider className="my-3" />
              <div className="flex items-center justify-center gap-3 font-mono-ledger text-[10px] uppercase tracking-[0.16em] text-[#4B4743]">
                <span>Freshly Prepared</span>
                <span className="w-1 h-1 rounded-full bg-[#B5854B]" />
                <span>73 Verified Items</span>
                <span className="w-1 h-1 rounded-full bg-[#B5854B]" />
                <span>{settings.currency}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Chapter A: BREAKFAST MENU */}
              <TiltInteractiveCard intensity={5}>
                <button
                  type="button"
                  onClick={() => selectChapter("breakfast")}
                  className="group relative w-full text-left rounded-[28px] bg-[#FAF6EE] border border-[#B5854B]/48 p-6 sm:p-7 overflow-hidden hover:border-[#141312] transition min-h-[300px] flex flex-col justify-between cursor-pointer studio-hairline-grid"
                >
                  <CornerOrnaments />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -bottom-3 right-3 font-ui font-bold uppercase tracking-[-0.06em] text-[72px] leading-none text-[#141312]/[0.045]"
                  >
                    CH·01
                  </span>

                  <div className="relative z-10 max-w-[62%]">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5EFE2] border border-[#B5854B]/35 font-mono-ledger text-[10px] font-medium uppercase tracking-[0.16em] text-[#77583C]">
                      <CafeIcon slug="cat-bagels" size={15} />
                      <span>
                        {breakfastCategoriesCount} Chapters · {breakfastItemsCount} Plates
                      </span>
                    </span>
                    <h1 className="mt-3 font-editorial italic text-3xl sm:text-4xl font-semibold text-[#141312] leading-tight">
                      {settings.breakfastCoverTitle}
                    </h1>
                    <p className="mt-2 text-xs sm:text-sm text-[#4B4743] leading-relaxed">
                      {settings.breakfastCoverSubtitle}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6">
                    <p className="font-editorial italic text-xs text-[#625D57] mb-3 max-w-[58%]">
                      {settings.breakfastFooterNote}
                    </p>
                    <span className="inline-flex min-h-11 px-5 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.2em] items-center gap-2 group-hover:bg-[#262422] transition pill-ledger-inset">
                      <span>Open Breakfast</span>
                      <ArrowRight className="w-4 h-4 text-[#B5854B] group-hover:translate-x-1 transition" />
                    </span>
                  </div>

                  {/* Floating Animated Breakfast Cutout */}
                  <motion.img
                    src={settings.breakfastCoverImageUrl || assetUrl("/images/menu/smoked-salmon-sourdough.webp")}
                    alt="Breakfast Menu Highlight"
                    decoding="async"
                    animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
                    transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
                    className="w-44 sm:w-52 h-auto object-contain absolute -right-4 bottom-4 group-hover:scale-108 transition duration-300 pointer-events-none drop-shadow-lg"
                  />
                </button>
              </TiltInteractiveCard>

              {/* Chapter B: DRINKS & DESSERTS MENU */}
              <TiltInteractiveCard intensity={5}>
                <button
                  type="button"
                  onClick={() => selectChapter("drinks")}
                  className="group relative w-full text-left rounded-[28px] bg-[#FAF6EE] border border-[#B5854B]/48 p-6 sm:p-7 overflow-hidden hover:border-[#141312] transition min-h-[300px] flex flex-col justify-between cursor-pointer studio-hairline-grid"
                >
                  <CornerOrnaments />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -bottom-3 right-3 font-ui font-bold uppercase tracking-[-0.06em] text-[72px] leading-none text-[#141312]/[0.045]"
                  >
                    CH·02
                  </span>

                  <div className="relative z-10 max-w-[64%]">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2EBE5] border border-[#163828]/20 font-mono-ledger text-[10px] font-medium uppercase tracking-[0.16em] text-[#163828]">
                      <CafeIcon slug="cat-hot-drinks" size={15} />
                      <span>
                        {drinksCategoriesCount} Chapters · {drinksItemsCount} Items
                      </span>
                    </span>
                    <h2 className="mt-3 font-editorial italic text-3xl sm:text-4xl font-semibold text-[#141312] leading-tight">
                      {settings.drinksCoverTitle}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-[#4B4743] leading-relaxed">
                      {settings.drinksCoverSubtitle}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6">
                    <p className="font-editorial italic text-xs text-[#625D57] mb-3 max-w-[60%]">
                      Hot Classics · V60 · Ceremonial Matcha · Iced · Refreshers · Patisserie
                    </p>
                    <span className="inline-flex min-h-11 px-5 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.2em] items-center gap-2 group-hover:bg-[#262422] transition pill-ledger-inset">
                      <span>Open Drinks</span>
                      <ArrowRight className="w-4 h-4 text-[#B5854B] group-hover:translate-x-1 transition" />
                    </span>
                  </div>

                  {/* Floating Animated Signature Drink Cutout */}
                  <motion.img
                    src={settings.drinksCoverImageUrl || assetUrl("/images/menu/ube-matcha-cloud.webp")}
                    alt="Drinks & Desserts Highlight"
                    decoding="async"
                    animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
                    transition={{ duration: 4.5, delay: 0.35, repeat: Infinity, ease: "easeInOut" }}
                    className="w-28 sm:w-34 h-auto object-contain absolute right-2 bottom-1 group-hover:scale-108 transition duration-300 pointer-events-none drop-shadow-lg"
                  />
                </button>
              </TiltInteractiveCard>
            </div>
          </div>
        ) : (
          /* ═══ ACTIVE INTERACTIVE MENU BROWSER ═══ */
          <div>
            {/* Top Chapter Switcher + View Mode Toggle + Search */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#B5854B]/35">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => selectChapter(null)}
                  aria-label="Back to Menu Chapters"
                  className="w-10 h-10 rounded-full bg-[#FAF6EE] border border-[#B5854B]/40 flex items-center justify-center text-[#141312] hover:bg-[#E9DFCE] transition cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                {/* Persistent 1-Tap Breakfast / Drinks Chapter Pill with Shared-Layout Indicator */}
                <div className="rounded-full bg-[#FAF6EE] border border-[#B5854B]/40 p-1 flex items-center">
                  {(["breakfast", "drinks"] as const).map((sec) => {
                    const isCurrent = activeSection === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => selectChapter(sec)}
                        className={`relative min-h-9 px-3.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] transition cursor-pointer ${
                          isCurrent ? "text-[#FAF6EE]" : "text-[#4B4743] hover:text-[#141312]"
                        }`}
                      >
                        {isCurrent && (
                          <motion.span
                            layoutId="menu-chapter-pill"
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-[#141312] pill-ledger-inset"
                          />
                        )}
                        <span className="relative z-10">
                          {sec === "breakfast" ? "Breakfast" : "Drinks"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3-Mode View Switcher (Deck · Editorial · Print List) + Search Trigger */}
              <div className="flex items-center gap-1.5">
                <div
                  role="group"
                  aria-label="Menu presentation style"
                  className="rounded-full bg-[#FAF6EE] border border-[#B5854B]/40 p-1 flex items-center"
                >
                  {(
                    [
                      { key: "deck", label: "Deck", icon: Layers, alwaysShowText: true },
                      { key: "editorial", label: "Cards", icon: LayoutGrid, alwaysShowText: false },
                      { key: "list", label: "Print", icon: List, alwaysShowText: false },
                    ] as const
                  ).map((mode) => {
                    const Icon = mode.icon;
                    const active = viewMode === mode.key;
                    return (
                      <button
                        key={mode.key}
                        type="button"
                        onClick={() => setViewMode(mode.key)}
                        aria-label={`${mode.label} view`}
                        className={`relative min-h-9 px-2.5 rounded-full text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer ${
                          active ? "text-[#FAF6EE]" : "text-[#4B4743] hover:text-[#141312]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="menu-viewmode-pill"
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                            className="absolute inset-0 rounded-full bg-[#141312] pill-ledger-inset"
                          />
                        )}
                        <Icon className="relative z-10 w-3.5 h-3.5" />
                        <span
                          className={`relative z-10 ${mode.alwaysShowText ? "" : "hidden xs:inline"}`}
                        >
                          {mode.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen((prev) => !prev);
                    if (searchOpen) setSearchQuery("");
                  }}
                  aria-label="Search menu items"
                  className={`w-10 h-10 rounded-full border flex items-center justify-center transition cursor-pointer ${
                    searchOpen
                      ? "bg-[#141312] text-[#FAF6EE] border-[#141312]"
                      : "bg-[#FAF6EE] text-[#141312] border-[#B5854B]/40"
                  }`}
                >
                  {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Expandable Live Search Bar */}
            <AnimatePresence>
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 relative">
                    <Search className="w-4 h-4 text-[#77583C] absolute left-3.5 top-[calc(50%+6px)] -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setDeckIndex(0);
                      }}
                      placeholder={`Search ${
                        activeSection === "breakfast"
                          ? "bagels, croissants, salads..."
                          : "espresso, matcha, smoothies, desserts..."
                      }`}
                      className="w-full min-h-11 pl-10 pr-4 rounded-full bg-[#FAF6EE] border border-[#B5854B]/50 text-sm text-[#141312] placeholder:text-[#625D57] focus:outline-none focus:border-[#141312]"
                      autoFocus
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sticky Horizontal Scrollable Category Selector */}
            <div className="sticky top-0 md:top-18 z-30 -mx-4 px-4 py-3 bg-[#F5EFE2]/94 backdrop-blur-md border-b border-[#B5854B]/25">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => handleCategorySelect("all")}
                  className={`relative shrink-0 min-h-11 px-4 rounded-full font-mono-ledger text-[11px] font-medium uppercase tracking-[0.15em] border transition cursor-pointer ${
                    selectedCategoryId === "all" && activeDeckCategoryPill === "all"
                      ? "text-[#FAF6EE] border-[#141312]"
                      : selectedCategoryId === "all"
                      ? "bg-[#E9DFCE] text-[#141312] border-[#B5854B]"
                      : "bg-[#FAF6EE] text-[#4B4743] border-[#B5854B]/35 hover:border-[#141312]"
                  }`}
                >
                  {selectedCategoryId === "all" && activeDeckCategoryPill === "all" && (
                    <motion.span
                      layoutId="menu-cat-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#141312] pill-ledger-inset"
                    />
                  )}
                  <span className="relative z-10">All ({orderedChapterProducts.length})</span>
                </button>

                {sectionCategories.map((cat) => {
                  const isSelected =
                    selectedCategoryId === cat.id || activeDeckCategoryPill === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategorySelect(cat.id)}
                      className={`relative shrink-0 min-h-11 px-3.5 rounded-full text-xs font-semibold border flex items-center gap-2 transition cursor-pointer ${
                        isSelected
                          ? "text-[#FAF6EE] border-[#141312]"
                          : "bg-[#FAF6EE] text-[#141312] border-[#B5854B]/35 hover:border-[#141312]"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="menu-cat-active-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[#141312] pill-ledger-inset"
                        />
                      )}
                      <CafeIcon
                        slug={cat.iconSlug}
                        size={17}
                        className={`relative z-10 ${isSelected ? "brightness-0 invert" : ""}`}
                      />
                      <span className="relative z-10">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ═══ MODE 1: SWIPEABLE FLOATING SINGLE-ITEM TASTING DECK (DEFAULT) ═══ */}
            {viewMode === "deck" && (
              <div className="mt-4">
                <FloatingMenuDeck
                  products={deckProducts}
                  categories={sectionCategories}
                  activeIndex={deckIndex}
                  onChangeIndex={handleDeckIndexChange}
                  onSelectProduct={(prod) => {
                    trackEvent("product_viewed", { slug: prod.slug, view: "deck" });
                    setInspectedProduct(prod);
                  }}
                />
              </div>
            )}

            {/* ═══ MODE 2: EDITORIAL SPREAD (Breakfast Zig-Zag / Drinks Ichiban 266×352 Portrait Cards) ═══ */}
            {viewMode === "editorial" && (
              <div className="mt-5 space-y-8">
                {sectionCategories
                  .filter((c) => selectedCategoryId === "all" || c.id === selectedCategoryId)
                  .map((cat, catOrder) => {
                    const catItems = filteredProducts.filter((p) => p.categoryId === cat.id);
                    if (catItems.length === 0) return null;

                    return (
                      <section key={cat.id} className="cv-auto">
                        <div className="mb-4 pb-2 border-b border-[#B5854B]/35 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono-ledger text-[10px] uppercase tracking-[0.16em] text-[#77583C]">
                              {String(catOrder + 1).padStart(2, "0")}
                            </span>
                            <CafeIcon slug={cat.iconSlug} size={20} />
                            <h2 className="font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312]">
                              {cat.name}
                            </h2>
                          </div>
                          <span className="font-mono-ledger text-[11px] uppercase tracking-[0.16em] text-[#77583C]">
                            [{catItems.length} {catItems.length === 1 ? "ITEM" : "ITEMS"}]
                          </span>
                        </div>

                        {activeSection === "breakfast" ? (
                          /* Breakfast Magazine Zig-Zag Spread */
                          <div className="space-y-3.5">
                            {catItems.map((item, idx) => {
                              const imgLeft = idx % 2 === 1;
                              return (
                                <motion.div
                                  key={item.id}
                                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                                  whileInView={{ opacity: 1, y: 0 }}
                                  viewport={{ once: true, margin: "-35px" }}
                                  transition={{
                                    duration: 0.45,
                                    delay: Math.min(idx * 0.05, 0.2),
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                >
                                  <TiltInteractiveCard intensity={3}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        trackEvent("product_viewed", { slug: item.slug, view: "zigzag" });
                                        setInspectedProduct(item);
                                      }}
                                      className="w-full text-left rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/35 p-4 sm:p-5 hover:border-[#141312] transition studio-hairline-grid grid grid-cols-12 items-center gap-4 cursor-pointer group"
                                    >
                                      <div
                                        className={`col-span-5 sm:col-span-4 flex items-center justify-center ${
                                          imgLeft ? "order-1" : "order-2"
                                        }`}
                                      >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                          src={item.imageUrl}
                                          alt={item.name}
                                          loading="lazy"
                                          decoding="async"
                                          className="max-h-32 sm:max-h-40 w-auto object-contain group-hover:-translate-y-1.5 group-hover:scale-108 transition duration-300 drop-shadow-md"
                                        />
                                      </div>
                                      <div
                                        className={`col-span-7 sm:col-span-8 ${
                                          imgLeft ? "order-2" : "order-1"
                                        }`}
                                      >
                                        <span className="font-mono-ledger text-[10px] uppercase tracking-[0.16em] text-[#77583C]">
                                          PLATE · {String(idx + 1).padStart(2, "0")}
                                        </span>
                                        <div className="flex items-baseline gap-1.5 mt-0.5">
                                          <h3 className="text-sm sm:text-base font-bold text-[#141312]">
                                            {item.name}
                                          </h3>
                                          <span className="editorial-dots hidden sm:block" />
                                          <span className="ml-auto font-mono-ledger text-sm sm:text-base font-medium text-[#77583C] shrink-0">
                                            {item.price} {item.currency}
                                          </span>
                                        </div>
                                        {item.description && (
                                          <p className="mt-1.5 font-editorial text-sm sm:text-base text-[#4B4743] leading-snug">
                                            {item.description}
                                          </p>
                                        )}
                                      </div>
                                    </button>
                                  </TiltInteractiveCard>
                                </motion.div>
                              );
                            })}
                          </div>
                        ) : (
                          /* Drinks ICHIBAN 266×352 Portrait Cards with Hairline Grid & Out-of-Bounds Cutout Hover */
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                            {catItems.map((item, idx) => {
                              const code = `MD-${String(idx + 1).padStart(2, "0")}`;
                              return (
                                <motion.div
                                  key={item.id}
                                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                                  whileInView={{ opacity: 1, y: 0 }}
                                  viewport={{ once: true, margin: "-30px" }}
                                  transition={{
                                    duration: 0.42,
                                    delay: Math.min((idx % 8) * 0.04, 0.22),
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                >
                                  <TiltInteractiveCard intensity={5} className="h-full">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        trackEvent("product_viewed", { slug: item.slug, view: "cards" });
                                        setInspectedProduct(item);
                                      }}
                                      className="group w-full h-full text-left rounded-[22px] bg-[#FAF6EE] border border-[#B5854B]/34 p-3.5 flex flex-col justify-between hover:border-[#141312] transition studio-hairline-grid cursor-pointer"
                                    >
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="font-mono-ledger text-[9px] uppercase tracking-[0.16em] text-[#77583C]">
                                          {code}
                                        </span>
                                        {item.availability === "sold_out" && (
                                          <span className="px-2 py-0.5 rounded-full bg-[#9B2C2C] text-[#FAF6EE] font-mono-ledger text-[9px] uppercase">
                                            Sold Out
                                          </span>
                                        )}
                                      </div>

                                      <div className="relative h-36 sm:h-40 flex items-center justify-center py-1">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                          src={item.imageUrl}
                                          alt={item.name}
                                          loading="lazy"
                                          decoding="async"
                                          className="max-h-34 sm:max-h-38 w-auto object-contain group-hover:-translate-y-2 group-hover:scale-108 transition duration-300 drop-shadow-sm"
                                        />
                                      </div>

                                      <div className="pt-2.5 border-t border-[#D4CFC7]/60 bg-[#FAF6EE]/90 rounded-b-xl">
                                        <h3 className="text-xs sm:text-sm font-bold text-[#141312] leading-snug line-clamp-1">
                                          {item.name}
                                        </h3>
                                        {item.subtitleNote && (
                                          <p className="font-editorial italic text-xs text-[#625D57] line-clamp-1 mt-0.5">
                                            {item.subtitleNote}
                                          </p>
                                        )}
                                        <p className="mt-1.5 font-mono-ledger text-xs sm:text-sm font-medium text-[#77583C]">
                                          {item.secondaryPrice
                                            ? `${item.price} / ${item.secondaryPrice}`
                                            : item.price}{" "}
                                          <span className="text-[10px]">{item.currency}</span>
                                        </p>
                                      </div>
                                    </button>
                                  </TiltInteractiveCard>
                                </motion.div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    );
                  })}
              </div>
            )}

            {/* ═══ MODE 3: CLASSIC V5 PRINT EDITORIAL LIST (Dotted Leaders) ═══ */}
            {viewMode === "list" && (
              <div className="mt-5 rounded-[26px] bg-[#FAF6EE] border border-[#B5854B]/45 p-5 sm:p-7 relative space-y-7">
                <CornerOrnaments />
                {sectionCategories
                  .filter((c) => selectedCategoryId === "all" || c.id === selectedCategoryId)
                  .map((cat) => {
                    const catItems = filteredProducts.filter((p) => p.categoryId === cat.id);
                    if (catItems.length === 0) return null;

                    return (
                      <section key={cat.id} className="cv-auto">
                        <div className="mb-3 pb-1.5 relative">
                          <h2 className="font-editorial italic text-2xl font-semibold text-[#262422]">
                            {cat.name}
                          </h2>
                          <span className="block w-14 h-[2px] bg-[#77583C] mt-1" />
                        </div>

                        <div className="divide-y divide-[#D4CFC7]/40">
                          {catItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                trackEvent("product_viewed", { slug: item.slug, view: "print_list" });
                                setInspectedProduct(item);
                              }}
                              className="w-full py-2.5 flex items-center gap-3 text-left hover:bg-[#F5EFE2]/70 rounded-xl px-2 -mx-2 transition cursor-pointer group"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.imageUrl}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="w-10 h-10 object-contain shrink-0 group-hover:scale-110 transition"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-baseline">
                                  <span className="text-sm font-semibold text-[#141312]">
                                    {item.name}
                                  </span>
                                  <span className="editorial-dots" />
                                  <span className="font-mono-ledger text-sm font-medium text-[#77583C] shrink-0">
                                    {item.secondaryPrice
                                      ? `${item.price} / ${item.secondaryPrice}`
                                      : item.price}
                                  </span>
                                </div>
                                {(item.subtitleNote || item.description) && (
                                  <p className="font-editorial italic text-xs text-[#625D57] mt-0.5 line-clamp-1">
                                    {item.subtitleNote || item.description}
                                  </p>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      </section>
                    );
                  })}
              </div>
            )}

            {/* ═══ EDITORIAL FOOTER EXTRAS BAR (Faithful to V5 Print Menus) ═══ */}
            {activeSection === "breakfast" && settings.breakfastFooterNote && (
              <div className="mt-7 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/45 px-5 py-4 text-center">
                <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.22em] text-[#77583C]">
                  SERVED WITH EVERY ORDER
                </p>
                <p className="mt-1 font-editorial italic text-base text-[#4B4743]">
                  {settings.breakfastFooterNote}
                </p>
              </div>
            )}

            {activeSection === "drinks" && activeDrinksExtras.length > 0 && (
              <div className="mt-7 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/45 px-5 py-4 text-center">
                <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.22em] text-[#77583C] mb-2">
                  CUP EXTRAS
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-[#4B4743]">
                  {activeDrinksExtras.map((ext, i) => (
                    <React.Fragment key={ext.id}>
                      {i > 0 && <span className="text-[#B5854B]">·</span>}
                      <span>
                        {ext.name}
                        {typeof ext.price === "number" ? ` (${ext.price} ${settings.currency})` : ""}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ═══ TACTILE PRODUCT TASTING BOTTOM SHEET ═══ */}
      <BottomSheet
        isOpen={Boolean(inspectedProduct)}
        onClose={() => setInspectedProduct(null)}
        maxWidthClass="max-w-lg"
      >
        {inspectedProduct && (
          <ProductDetailContent
            product={inspectedProduct}
            category={categories.find((c) => c.id === inspectedProduct.categoryId)}
            extras={extras}
            breakfastFooterNote={settings.breakfastFooterNote}
            relatedProducts={products.filter(
              (p) =>
                p.categoryId === inspectedProduct.categoryId &&
                p.id !== inspectedProduct.id &&
                p.availability === "available"
            )}
            onSelectRelated={(prod) => setInspectedProduct(prod)}
            showStandaloneLink
          />
        )}
      </BottomSheet>
    </CustomerShell>
  );
}
