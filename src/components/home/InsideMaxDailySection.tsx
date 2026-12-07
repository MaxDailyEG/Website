"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Pin, Sparkles } from "lucide-react";
import type { InsidePost, InsidePostTag, WebsiteSettings } from "@/types/domain";
import { BottomSheet } from "@/components/common/BottomSheet";
import { CornerOrnaments } from "@/components/branding/CornerOrnaments";
import {
  AnimatedGoldDivider,
  EditorialSectionReveal,
  TiltInteractiveCard,
} from "@/components/motion/MotionPrimitives";

interface InsideMaxDailySectionProps {
  posts: InsidePost[];
  settings: WebsiteSettings;
}

const FILTER_TAGS: Array<"All" | InsidePostTag> = [
  "All",
  "News",
  "New Drop",
  "Atmosphere",
  "Behind the Bar",
  "Community",
];

export function InsideMaxDailySection({ posts, settings }: InsideMaxDailySectionProps) {
  const [selectedTag, setSelectedTag] = useState<"All" | InsidePostTag>("All");
  const [activeLightboxIdx, setActiveLightboxIdx] = useState<number | null>(null);

  const availableTags = useMemo(() => {
    const present = new Set(posts.map((p) => p.tag));
    return FILTER_TAGS.filter((t) => t === "All" || present.has(t));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (selectedTag === "All") return posts;
    return posts.filter((p) => p.tag === selectedTag);
  }, [posts, selectedTag]);

  const inspectedPost =
    activeLightboxIdx !== null && filteredPosts[activeLightboxIdx]
      ? filteredPosts[activeLightboxIdx]
      : null;

  if (posts.length === 0) return null;

  return (
    <section id="inside-max-daily" className="px-4 py-7 max-w-5xl mx-auto scroll-mt-20">
      <EditorialSectionReveal>
        <div className="text-center max-w-xl mx-auto mb-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#B5854B]/40 font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#77583C]">
            <Sparkles className="w-3 h-3 text-[#B5854B]" />
            <span>{settings.insideSectionEyebrow || "INSIDE MAX DAILY"}</span>
          </span>
          <h2 className="mt-2.5 font-editorial italic text-3xl sm:text-4xl font-semibold text-[#141312]">
            {settings.insideSectionTitle || "Latest News, Stories & Café Moments"}
          </h2>
          <AnimatedGoldDivider className="my-2.5" />
          <p className="text-xs sm:text-sm text-[#4B4743] leading-relaxed">
            {settings.insideSectionSubtitle}
          </p>
        </div>

        {/* Interactive Tag Filter Pills with Shared-Layout Spring Indicator */}
        {availableTags.length > 2 && (
          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-3">
            {availableTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedTag(tag);
                    setActiveLightboxIdx(null);
                  }}
                  className={`relative shrink-0 min-h-10 px-4 rounded-full text-xs font-bold uppercase tracking-[0.15em] border transition cursor-pointer ${
                    active
                      ? "text-[#FAF6EE] border-[#141312]"
                      : "bg-[#FAF6EE] text-[#4B4743] border-[#B5854B]/35 hover:border-[#141312]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="inside-filter-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#141312] -z-0"
                    />
                  )}
                  <span className="relative z-10">{tag}</span>
                </button>
              );
            })}
          </div>
        )}
      </EditorialSectionReveal>

      {/* Editorial Bento Grid of News & Photos */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredPosts.map((post, idx) => {
            const isHeroLead = idx === 0 && filteredPosts.length >= 3;
            return (
              <motion.article
                key={post.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.06, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={isHeroLead ? "md:col-span-7" : idx === 1 && filteredPosts.length >= 3 ? "md:col-span-5" : "md:col-span-6"}
              >
                <TiltInteractiveCard intensity={4} className="h-full">
                  <button
                    type="button"
                    onClick={() => setActiveLightboxIdx(idx)}
                    className="group relative w-full h-full text-left rounded-[26px] bg-[#FAF6EE] border border-[#B5854B]/40 overflow-hidden shadow-[var(--shadow-pedestal)] hover:border-[#141312] transition flex flex-col cursor-pointer"
                  >
                    <CornerOrnaments className="w-5 h-5 z-20" />

                    {/* WebP Photo Frame with Smooth Zoom */}
                    <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#E9DFCE]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-106 transition duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#141312]/65 via-transparent to-[#141312]/15" />

                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-[#FAF6EE]/95 text-[#141312] font-mono-ledger text-[10px] font-medium uppercase tracking-[0.16em] shadow-sm">
                          {String(idx + 1).padStart(2, "0")} · {post.tag}
                        </span>
                        {post.isPinned && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#163828]/92 text-[#FAF6EE] font-mono-ledger text-[10px] font-medium uppercase tracking-wider">
                            <Pin className="w-3 h-3" />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>

                      <div className="absolute bottom-3 left-3.5 flex items-center gap-1.5 font-mono-ledger text-[11px] text-[#FAF6EE]/90">
                        <Calendar className="w-3.5 h-3.5 text-[#D6B284]" />
                        <span>{post.publishedAt}</span>
                      </div>
                    </div>

                    {/* Story Copy */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-editorial italic text-2xl font-semibold text-[#141312] leading-snug group-hover:text-[#77583C] transition">
                          {post.title}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-[#4B4743] leading-relaxed line-clamp-3">
                          {post.caption}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#D4CFC7]/55 flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-[#141312]">
                        <span>{post.ctaLabel || "Read Story & Photo"}</span>
                        <ArrowRight className="w-4 h-4 text-[#B5854B] group-hover:translate-x-1 transition" />
                      </div>
                    </div>
                  </button>
                </TiltInteractiveCard>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Interactive Story & Photo Lightbox Bottom Sheet */}
      <BottomSheet
        isOpen={Boolean(inspectedPost)}
        onClose={() => setActiveLightboxIdx(null)}
        eyebrow={inspectedPost ? `${inspectedPost.tag} · ${inspectedPost.publishedAt}` : undefined}
        title={inspectedPost?.title}
        maxWidthClass="max-w-2xl"
      >
        {inspectedPost && activeLightboxIdx !== null && (
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden border border-[#B5854B]/35 bg-[#141312]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={inspectedPost.imageUrl}
                alt={inspectedPost.title}
                decoding="async"
                className="w-full max-h-[54dvh] object-contain mx-auto"
              />

              {filteredPosts.length > 1 && (
                <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
                  <button
                    type="button"
                    disabled={activeLightboxIdx <= 0}
                    onClick={() => setActiveLightboxIdx((i) => Math.max(0, (i ?? 0) - 1))}
                    aria-label="Previous story"
                    className="pointer-events-auto w-10 h-10 rounded-full bg-[#FAF6EE]/90 border border-[#B5854B]/45 flex items-center justify-center text-[#141312] disabled:opacity-30 shadow-md cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={activeLightboxIdx >= filteredPosts.length - 1}
                    onClick={() =>
                      setActiveLightboxIdx((i) => Math.min(filteredPosts.length - 1, (i ?? 0) + 1))
                    }
                    aria-label="Next story"
                    className="pointer-events-auto w-10 h-10 rounded-full bg-[#FAF6EE]/90 border border-[#B5854B]/45 flex items-center justify-center text-[#141312] disabled:opacity-30 shadow-md cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <p className="text-sm text-[#262422] leading-relaxed">{inspectedPost.caption}</p>

            {inspectedPost.ctaHref && (
              <div className="pt-1">
                <Link
                  href={inspectedPost.ctaHref}
                  onClick={() => setActiveLightboxIdx(null)}
                  className="w-full min-h-12 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[#262422] transition"
                >
                  <span>{inspectedPost.ctaLabel || "Explore Menu"}</span>
                  <ArrowRight className="w-4 h-4 text-[#B5854B]" />
                </Link>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </section>
  );
}
