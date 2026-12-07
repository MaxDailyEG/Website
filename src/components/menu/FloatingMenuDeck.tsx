"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  type PanInfo,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, ZoomIn, ZoomOut } from "lucide-react";
import type { Category, Product } from "@/types/domain";
import { CornerOrnaments } from "@/components/branding/CornerOrnaments";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { SteamWispGraphic } from "@/components/motion/MotionPrimitives";

interface FloatingMenuDeckProps {
  products: Product[];
  categories: Category[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onSelectProduct: (product: Product) => void;
}

export function FloatingMenuDeck({
  products,
  categories,
  activeIndex,
  onChangeIndex,
  onSelectProduct,
}: FloatingMenuDeckProps) {
  const prefersReducedMotion = useReducedMotion();
  const [direction, setDirection] = useState<1 | -1>(1);
  const [pinZoomed, setPinZoomed] = useState(false);
  const scrubberRef = useRef<HTMLDivElement | null>(null);

  // Drag-linked subtle card tilt (GPU motion value, zero React re-render)
  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-160, 0, 160], [-5, 0, 5]);

  const safeIndex = Math.max(0, Math.min(products.length - 1, activeIndex));
  const current = products[safeIndex];
  const prevItem = safeIndex > 0 ? products[safeIndex - 1] : null;
  const nextItem = safeIndex < products.length - 1 ? products[safeIndex + 1] : null;

  const currentCategory = categories.find((c) => c.id === current?.categoryId);

  const categorySiblings = products.filter((p) => p.categoryId === current?.categoryId);
  const posInCategory = categorySiblings.findIndex((p) => p.id === current?.id) + 1;

  const isHotBrew =
    currentCategory?.slug === "hot-drinks" ||
    (currentCategory?.slug === "pour-over" && !current?.name.toLowerCase().includes("iced"));

  const goPrev = useCallback(() => {
    if (safeIndex > 0) {
      setPinZoomed(false);
      setDirection(-1);
      onChangeIndex(safeIndex - 1);
    }
  }, [safeIndex, onChangeIndex]);

  const goNext = useCallback(() => {
    if (safeIndex < products.length - 1) {
      setPinZoomed(false);
      setDirection(1);
      onChangeIndex(safeIndex + 1);
    }
  }, [safeIndex, products.length, onChangeIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext]);

  useEffect(() => {
    const strip = scrubberRef.current;
    if (!strip) return;
    const activeThumb = strip.querySelector<HTMLButtonElement>(`[data-idx="${safeIndex}"]`);
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [safeIndex]);

  if (!current) {
    return (
      <div className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/35 p-10 text-center">
        <p className="font-editorial italic text-xl text-[#4B4743]">No items match this filter.</p>
      </div>
    );
  }

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 44;
    const velocityThreshold = 340;
    if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
      goNext();
    } else if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
      goPrev();
    }
  };

  const modelCode = `MD-${String(safeIndex + 1).padStart(2, "0")}`;

  return (
    <div className="select-none">
      {/* Category Collection Header Counter */}
      <div className="flex items-center justify-between px-1 mb-2.5">
        <div className="inline-flex items-center gap-2">
          {currentCategory && <CafeIcon slug={currentCategory.iconSlug} size={17} />}
          <span className="font-editorial italic text-xl font-semibold text-[#141312]">
            {currentCategory?.name || "Collection"}
          </span>
        </div>
        <span className="font-mono-ledger text-[11px] font-medium uppercase tracking-[0.18em] text-[#77583C]">
          [{String(posInCategory).padStart(2, "0")} / {String(categorySiblings.length).padStart(2, "0")}]
        </span>
      </div>

      {/* ═══ FLOATING CARD STAGE WITH BLURRED DEPTH-OF-FIELD NEIGHBORS ═══ */}
      <div className="relative flex items-center justify-center py-2 overflow-hidden">
        {/* Left Peeking Blurred Card */}
        {prevItem && (
          <button
            type="button"
            onClick={goPrev}
            aria-label={`Previous item: ${prevItem.name}`}
            className="hidden xs:flex absolute left-0 z-10 w-16 sm:w-28 h-[350px] -translate-x-7 sm:-translate-x-10 rounded-[24px] bg-[#FAF6EE]/70 border border-[#B5854B]/25 items-center justify-end pr-2 opacity-50 blur-[1.5px] hover:blur-none hover:opacity-95 transition cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={prevItem.imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-14 sm:w-20 h-auto object-contain opacity-80"
            />
          </button>
        )}

        {/* Right Peeking Blurred Card */}
        {nextItem && (
          <button
            type="button"
            onClick={goNext}
            aria-label={`Next item: ${nextItem.name}`}
            className="hidden xs:flex absolute right-0 z-10 w-16 sm:w-28 h-[350px] translate-x-7 sm:translate-x-10 rounded-[24px] bg-[#FAF6EE]/70 border border-[#B5854B]/25 items-center justify-start pl-2 opacity-50 blur-[1.5px] hover:blur-none hover:opacity-95 transition cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={nextItem.imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-14 sm:w-20 h-auto object-contain opacity-80"
            />
          </button>
        )}

        {/* Desktop Previous Arrow */}
        <button
          type="button"
          onClick={goPrev}
          disabled={!prevItem}
          aria-label="Previous card"
          className="hidden md:flex absolute left-4 z-20 w-12 h-12 rounded-full bg-[#FAF6EE] border border-[#B5854B]/50 items-center justify-center text-[#141312] hover:bg-[#F5EFE2] disabled:opacity-25 transition cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Active Swipeable Single-Item Floating Card (Meridian Grid + Ichiban Oversized Lettering) */}
        <div className="w-full max-w-[348px] sm:max-w-[404px] mx-auto px-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              style={prefersReducedMotion ? undefined : { x: dragX, rotate: dragRotate }}
              drag={pinZoomed ? false : "x"}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.24}
              onDragEnd={handleDragEnd}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * 58, scale: 0.96 }
              }
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -58, scale: 0.96 }
              }
              transition={{ type: "spring", stiffness: 360, damping: 32, mass: 0.85 }}
              className="relative rounded-[28px] bg-[#FAF6EE] border border-[#B5854B]/48 shadow-[0_22px_50px_-22px_rgba(20,19,18,0.2)] p-5 pt-5 flex flex-col justify-between min-h-[430px] cursor-grab active:cursor-grabbing touch-pan-y studio-hairline-grid overflow-hidden"
            >
              <CornerOrnaments className="w-6 h-6" />

              {/* Top Monospace Model Code, Badges & 1.7x Camera Push-In Pin Toggle */}
              <div className="flex items-center justify-between gap-2 relative z-20">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.16em] text-[#77583C] bg-[#F5EFE2] px-2.5 py-1 rounded-full border border-[#B5854B]/30">
                    {modelCode}
                  </span>
                  {current.badge && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E2EBE5] text-[#163828] font-mono-ledger text-[10px] font-medium uppercase tracking-[0.14em]">
                      <Sparkles className="w-3 h-3" />
                      <span>{current.badge}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {current.availability === "sold_out" && (
                    <span className="px-2.5 py-1 rounded-full bg-[#9B2C2C] text-[#FAF6EE] font-mono-ledger text-[10px] font-medium uppercase">
                      Sold Out
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setPinZoomed((z) => !z)}
                    aria-label={pinZoomed ? "Reset zoom" : "Zoom in on product"}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer ${
                      pinZoomed
                        ? "bg-[#141312] text-[#FAF6EE] border-[#141312]"
                        : "bg-[#FAF6EE]/90 text-[#141312] border-[#B5854B]/40 hover:border-[#141312]"
                    }`}
                  >
                    {pinZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Hero Floating Transparent Cutout + Ichiban Monumental Background Type */}
              <div className="relative my-2 h-56 sm:h-60 flex flex-col items-center justify-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute font-ui font-bold uppercase tracking-[-0.055em] text-[58px] sm:text-[68px] leading-none text-[#141312]/[0.05] whitespace-nowrap"
                >
                  {currentCategory?.slug.split("-")[0] || "MAX"}
                </span>

                <div
                  aria-hidden="true"
                  className="absolute w-40 h-40 rounded-full bg-[#E9DFCE]/70 blur-xl"
                />

                {isHotBrew && !pinZoomed && (
                  <SteamWispGraphic className="w-14 h-10 -mb-3 relative z-10" />
                )}

                <motion.button
                  type="button"
                  onClick={() => onSelectProduct(current)}
                  animate={
                    prefersReducedMotion
                      ? { scale: pinZoomed ? 1.55 : 1 }
                      : {
                          scale: pinZoomed ? 1.65 : 1,
                          y: pinZoomed ? 6 : [0, -5, 0],
                        }
                  }
                  transition={
                    pinZoomed
                      ? { type: "spring", stiffness: 260, damping: 24 }
                      : {
                          scale: { type: "spring", stiffness: 260, damping: 24 },
                          y: { duration: 4.1, repeat: Infinity, ease: "easeInOut" },
                        }
                  }
                  aria-label={`Inspect ${current.name}`}
                  className="relative z-10 flex items-center justify-center group cursor-pointer focus:outline-none"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.imageUrl}
                    alt={current.name}
                    draggable={false}
                    decoding="async"
                    className="max-h-50 sm:max-h-54 w-auto object-contain drop-shadow-[0_18px_22px_rgba(20,19,18,0.2)] group-hover:scale-105 transition duration-300"
                  />
                </motion.button>
              </div>

              {/* Editorial Product Title, Price & Notes */}
              <div className="relative z-20 pt-3 border-t border-[#B5854B]/30 bg-[#FAF6EE]/92 backdrop-blur-xs rounded-b-2xl">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-lg sm:text-xl font-bold text-[#141312] leading-snug">
                    {current.name}
                  </h3>
                  <span className="font-mono-ledger text-base sm:text-lg font-medium text-[#77583C] whitespace-nowrap shrink-0">
                    {current.secondaryPrice
                      ? `${current.price} / ${current.secondaryPrice}`
                      : current.price}{" "}
                    <span className="text-xs">{current.currency}</span>
                  </span>
                </div>

                {current.subtitleNote && (
                  <p className="mt-1 font-editorial italic text-sm text-[#77583C]">
                    {current.subtitleNote}
                  </p>
                )}

                {current.description && (
                  <p className="mt-1.5 text-xs text-[#4B4743] leading-relaxed line-clamp-2">
                    {current.description}
                  </p>
                )}

                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={!prevItem}
                      aria-label="Previous item"
                      className="md:hidden w-10 h-10 rounded-full bg-[#F5EFE2] border border-[#B5854B]/35 flex items-center justify-center text-[#141312] disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={!nextItem}
                      aria-label="Next item"
                      className="md:hidden w-10 h-10 rounded-full bg-[#F5EFE2] border border-[#B5854B]/35 flex items-center justify-center text-[#141312] disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProduct(current)}
                    className="min-h-10 px-4 rounded-full bg-[#141312] text-[#FAF6EE] text-[11px] font-bold uppercase tracking-[0.18em] hover:bg-[#262422] active:scale-95 transition pill-ledger-inset cursor-pointer"
                  >
                    Inspect Details
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop Next Arrow */}
        <button
          type="button"
          onClick={goNext}
          disabled={!nextItem}
          aria-label="Next card"
          className="hidden md:flex absolute right-4 z-20 w-12 h-12 rounded-full bg-[#FAF6EE] border border-[#B5854B]/50 items-center justify-center text-[#141312] hover:bg-[#F5EFE2] disabled:opacity-25 transition cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <p className="text-center font-mono-ledger text-[10px] uppercase tracking-[0.16em] text-[#625D57] mt-1.5">
        Swipe card · Tap magnifier for 1.7x detail · Tap strip below to jump
      </p>

      {/* ═══ QUICK-JUMP MINI-THUMBNAIL SCRUBBER STRIP ═══ */}
      <div
        ref={scrubberRef}
        className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar py-1.5 px-1"
        role="tablist"
        aria-label="Quick jump product strip"
      >
        {products.map((p, idx) => {
          const active = idx === safeIndex;
          return (
            <button
              key={p.id}
              data-idx={idx}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setPinZoomed(false);
                setDirection(idx >= safeIndex ? 1 : -1);
                onChangeIndex(idx);
              }}
              className={`relative shrink-0 min-h-14 px-2.5 py-1.5 rounded-2xl border flex items-center gap-2 transition cursor-pointer ${
                active
                  ? "text-[#FAF6EE] border-[#141312]"
                  : "bg-[#FAF6EE] text-[#141312] border-[#B5854B]/30 hover:border-[#B5854B]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="deck-scrubber-active"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-2xl bg-[#141312] pill-ledger-inset -z-0"
                />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
                className="relative z-10 w-8 h-8 object-contain shrink-0"
              />
              <div className="relative z-10 text-left max-w-[108px]">
                <p className="text-[11px] font-semibold truncate leading-tight">{p.name}</p>
                <p
                  className={`font-mono-ledger text-[10px] leading-tight mt-0.5 ${
                    active ? "text-[#D6B284]" : "text-[#77583C]"
                  }`}
                >
                  {p.price} {p.currency}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
