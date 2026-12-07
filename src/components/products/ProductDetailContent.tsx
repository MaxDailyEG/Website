"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, ZoomIn, ZoomOut } from "lucide-react";
import type { Category, Product, ProductExtra } from "@/types/domain";
import { CornerOrnaments } from "@/components/branding/CornerOrnaments";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { SteamWispGraphic } from "@/components/motion/MotionPrimitives";

interface ProductDetailContentProps {
  product: Product;
  category?: Category;
  extras: ProductExtra[];
  relatedProducts: Product[];
  breakfastFooterNote?: string;
  onSelectRelated?: (product: Product) => void;
  showStandaloneLink?: boolean;
}

export function ProductDetailContent({
  product,
  category,
  extras,
  relatedProducts,
  breakfastFooterNote,
  onSelectRelated,
  showStandaloneLink = false,
}: ProductDetailContentProps) {
  const prefersReducedMotion = useReducedMotion();
  const [zoomed, setZoomed] = useState(false);

  const [selectedOpts, setSelectedOpts] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const opt of product.options) {
      if (!init[opt.optionType]) {
        init[opt.optionType] = opt.id;
      }
    }
    return init;
  });

  const groupedOptions = useMemo(() => {
    const groups = new Map<string, Product["options"]>();
    for (const opt of product.options) {
      const list = groups.get(opt.optionType) || [];
      list.push(opt);
      groups.set(opt.optionType, list);
    }
    return Array.from(groups.entries());
  }, [product.options]);

  const activePriceDisplay = useMemo(() => {
    for (const optId of Object.values(selectedOpts)) {
      const match = product.options.find((o) => o.id === optId);
      if (match && typeof match.explicitPrice === "number") {
        return `${match.explicitPrice} ${product.currency}`;
      }
    }
    if (product.secondaryPrice) {
      return `${product.price} / ${product.secondaryPrice} ${product.currency}`;
    }
    return `${product.price} ${product.currency}`;
  }, [product, selectedOpts]);

  const isDrink = category?.menuType === "drinks";
  const isHotBrew =
    category?.slug === "hot-drinks" ||
    (category?.slug === "pour-over" && !product.name.toLowerCase().includes("iced"));
  const relevantExtras = isDrink ? extras.filter((e) => e.applicableTo === "drinks" && e.isActive) : [];

  return (
    <div className="space-y-5">
      {/* Floating HD Cutout Showcase Pedestal (Meridian Studio Hairline Grid + 1.7x Camera Push-In) */}
      <div className="relative rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/38 p-6 flex flex-col items-center justify-center min-h-[265px] overflow-hidden studio-hairline-grid">
        <CornerOrnaments className="w-6 h-6" />

        {/* Ichiban Monumental Background Type */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute font-ui font-bold uppercase tracking-[-0.055em] text-[64px] sm:text-[84px] leading-none text-[#141312]/[0.045] whitespace-nowrap"
        >
          MAX DAILY
        </span>

        {product.availability === "sold_out" && (
          <span className="absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-[#9B2C2C] text-[#FAF6EE] font-mono-ledger text-[10px] font-medium uppercase tracking-widest">
            Currently Unavailable
          </span>
        )}
        {product.badge && product.availability === "available" && (
          <span className="absolute top-3.5 left-3.5 z-20 px-3 py-1 rounded-full bg-[#E2EBE5] text-[#163828] font-mono-ledger text-[10px] font-medium uppercase tracking-[0.16em]">
            {product.badge}
          </span>
        )}

        {product.imageUrl && (
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Reset product zoom" : "Zoom in on product"}
            className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#FAF6EE]/92 border border-[#B5854B]/40 flex items-center justify-center text-[#141312] hover:border-[#141312] transition cursor-pointer"
          >
            {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
          </button>
        )}

        {isHotBrew && !zoomed && (
          <SteamWispGraphic className="w-14 h-10 -mb-3 relative z-10" />
        )}

        {product.imageUrl ? (
          <motion.img
            src={product.imageUrl}
            alt={product.name}
            decoding="async"
            onClick={() => setZoomed((z) => !z)}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 10 }}
            animate={{
              opacity: 1,
              scale: zoomed ? 1.65 : 1,
              y: zoomed ? 8 : 0,
            }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="relative z-10 max-h-56 sm:max-h-64 w-auto object-contain drop-shadow-[0_18px_24px_rgba(20,19,18,0.18)] select-none cursor-zoom-in"
          />
        ) : (
          <div className="w-36 h-36 rounded-full bg-[#E9DFCE] flex items-center justify-center text-xs text-[#77583C]">
            Image Pending
          </div>
        )}
      </div>

      {/* Header, Category & Price */}
      <div className="flex items-start justify-between gap-4 border-b border-[#B5854B]/30 pb-4">
        <div>
          {category && (
            <div className="inline-flex items-center gap-1.5 font-mono-ledger text-[11px] font-medium uppercase tracking-[0.18em] text-[#77583C]">
              <CafeIcon slug={category.iconSlug} size={16} />
              <span>{category.name}</span>
            </div>
          )}
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#141312] leading-tight">
            {product.name}
          </h1>
          {product.subtitleNote && (
            <p className="mt-1 font-editorial italic text-base text-[#625D57]">
              {product.subtitleNote}
            </p>
          )}
        </div>

        <div className="text-right shrink-0">
          <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#F5EFE2] border border-[#B5854B]/45 font-mono-ledger text-sm sm:text-base font-medium text-[#77583C]">
            {activePriceDisplay}
          </span>
          {product.priceLabel && (
            <p className="mt-1 font-mono-ledger text-[10px] uppercase tracking-[0.15em] text-[#625D57]">
              {product.priceLabel}
            </p>
          )}
        </div>
      </div>

      {/* Confirmed Description */}
      {product.description && (
        <p className="text-sm text-[#262422] leading-relaxed">{product.description}</p>
      )}

      {/* Confirmed Menu Options (Size / Temperature / Chocolate / Flavor) */}
      {groupedOptions.length > 0 && (
        <div className="space-y-3">
          {groupedOptions.map(([groupType, opts]) => (
            <div key={groupType}>
              <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#77583C] mb-2">
                Available{" "}
                {groupType === "size"
                  ? "Sizes"
                  : groupType === "temperature"
                  ? "Serving"
                  : "Options"}
              </p>
              <div className="flex flex-wrap gap-2">
                {opts.map((opt) => {
                  const active = selectedOpts[groupType] === opt.id;
                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                      onClick={() =>
                        setSelectedOpts((prev) => ({ ...prev, [groupType]: opt.id }))
                      }
                      className={`min-h-11 px-4 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer ${
                        active
                          ? "bg-[#141312] text-[#FAF6EE] border-[#141312] pill-ledger-inset"
                          : "bg-[#F5EFE2] text-[#141312] border-[#B5854B]/40 hover:bg-[#E9DFCE]"
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 text-[#B5854B]" />}
                      <span>{opt.name}</span>
                      {typeof opt.explicitPrice === "number" && (
                        <span
                          className={`font-mono-ledger ${
                            active ? "text-[#D6B284]" : "text-[#77583C]"
                          }`}
                        >
                          · {opt.explicitPrice} {product.currency}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Confirmed Ingredients */}
      {product.ingredients.length > 0 && (
        <div>
          <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#77583C] mb-2">
            Confirmed Ingredients
          </p>
          <div className="flex flex-wrap gap-1.5">
            {product.ingredients.map((ing, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full bg-[#F5EFE2] border border-[#D4CFC7] text-xs text-[#262422]"
              >
                {ing}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Breakfast Included Side Note */}
      {category?.menuType === "breakfast" && category.slug !== "salads" && breakfastFooterNote && (
        <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 px-4 py-3 text-xs font-editorial italic text-[#262422]">
          {breakfastFooterNote}
        </div>
      )}

      {/* Confirmed Cup Extras (Drinks) */}
      {relevantExtras.length > 0 && category?.slug !== "desserts" && (
        <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <CafeIcon slug="cat-extras" size={16} />
            <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#141312]">
              Available Cup Extras (Ask Barista)
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {relevantExtras.map((ext) => (
              <span
                key={ext.id}
                className="px-2.5 py-1 rounded-full bg-[#FAF6EE] border border-[#B5854B]/25 text-[11px] text-[#4B4743]"
              >
                {ext.name}
                {typeof ext.price === "number" ? ` (+${ext.price} ${product.currency})` : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Related Items */}
      {relatedProducts.length > 0 && (
        <div className="pt-2 border-t border-[#D4CFC7]/60">
          <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#77583C] mb-2.5">
            More in {category?.name || "Menu"}
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {relatedProducts.slice(0, 3).map((rel) =>
              onSelectRelated ? (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    onSelectRelated(rel);
                  }}
                  className="group rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/25 p-2.5 text-center hover:border-[#141312] transition cursor-pointer"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={rel.imageUrl}
                    alt={rel.name}
                    loading="lazy"
                    decoding="async"
                    className="h-16 w-auto mx-auto object-contain group-hover:-translate-y-1 transition"
                  />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#141312] line-clamp-1">
                    {rel.name}
                  </p>
                  <p className="font-mono-ledger text-[10px] text-[#77583C]">
                    {rel.price} {rel.currency}
                  </p>
                </button>
              ) : (
                <Link
                  key={rel.id}
                  href={`/product/${rel.slug}`}
                  className="group rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/25 p-2.5 text-center hover:border-[#141312] transition"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={rel.imageUrl}
                    alt={rel.name}
                    loading="lazy"
                    decoding="async"
                    className="h-16 w-auto mx-auto object-contain group-hover:-translate-y-1 transition"
                  />
                  <p className="mt-1.5 text-[11px] font-semibold text-[#141312] line-clamp-1">
                    {rel.name}
                  </p>
                  <p className="font-mono-ledger text-[10px] text-[#77583C]">
                    {rel.price} {rel.currency}
                  </p>
                </Link>
              )
            )}
          </div>
        </div>
      )}

      {showStandaloneLink && (
        <div className="pt-1 flex justify-end">
          <Link
            href={`/product/${product.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#77583C] hover:text-[#141312] min-h-10 px-2"
          >
            <span>Open Full Product Page</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
