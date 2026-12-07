"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Star, X } from "lucide-react";
import type { WebsiteSettings } from "@/types/domain";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { trackEvent } from "@/lib/analytics/tracker";

interface SocialHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: WebsiteSettings;
}

interface LiveReviewData {
  configured: boolean;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
}

export function SocialHubModal({ isOpen, onClose, settings }: SocialHubModalProps) {
  const [reviewData, setReviewData] = useState<LiveReviewData>({ configured: false });

  useEffect(() => {
    if (!isOpen || process.env.NEXT_PUBLIC_GITHUB_PAGES === "true") return;
    let cancelled = false;
    fetch("/api/integrations/google-reviews")
      .then((r) => (r.ok ? r.json() : { configured: false }))
      .then((data) => {
        if (!cancelled) setReviewData(data);
      })
      .catch(() => {
        if (!cancelled) setReviewData({ configured: false });
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const channels = [
    {
      id: "instagram",
      label: "Instagram",
      subtitle: settings.instagramUrl ? settings.instagramHandle || "Follow daily pours" : "Pending URL in Admin Settings",
      url: settings.instagramUrl,
      icon: "social-instagram",
    },
    {
      id: "facebook",
      label: "Facebook",
      subtitle: settings.facebookUrl ? settings.facebookHandle || "Community & updates" : "Pending URL in Admin Settings",
      url: settings.facebookUrl,
      icon: "social-facebook",
    },
    ...(settings.tiktokUrl
      ? [
          {
            id: "tiktok",
            label: "TikTok",
            subtitle: settings.tiktokHandle || "Short-form reels & pours",
            url: settings.tiktokUrl,
            icon: "social-tiktok",
          },
        ]
      : []),
    {
      id: "maps",
      label: "Google Maps",
      subtitle: settings.googleMapsUrl ? "Directions & café pin" : "Pending Google Maps link in Admin",
      url: settings.googleMapsUrl || reviewData.googleMapsUri || "",
      icon: "visit-directions",
    },
    ...(settings.whatsappUrl
      ? [
          {
            id: "whatsapp",
            label: "WhatsApp",
            subtitle: settings.whatsappNumber || "Direct café contact",
            url: settings.whatsappUrl,
            icon: "social-whatsapp",
          },
        ]
      : []),
  ];

  const reviewsHref = settings.googleReviewsUrl || reviewData.googleMapsUri || settings.googleMapsUrl || "";

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="MAX DAILY Social Hub Tablet"
        >
          <motion.button
            type="button"
            aria-label="Close Social Hub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#141312]/65 backdrop-blur-[3px] cursor-pointer"
          />

          {/* Countertop Tablet Bezel Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative z-10 w-full max-w-md rounded-[30px] bg-[#141312] p-2.5 sm:p-3 shadow-[0_28px_70px_rgba(0,0,0,0.45)] border border-[#B5854B]/45"
          >
            {/* Tablet Camera Dot */}
            <div className="flex justify-center pb-2">
              <span className="w-2 h-2 rounded-full bg-[#262422] ring-1 ring-[#B5854B]/30" />
            </div>

            {/* Inner Warm Cotton Screen */}
            <div className="relative rounded-[22px] bg-[#FAF6EE] px-5 py-5 max-h-[80dvh] overflow-y-auto">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Social Hub"
                className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-[#F5EFE2] border border-[#B5854B]/30 flex items-center justify-center text-[#141312] hover:bg-[#E9DFCE] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center pt-1 pb-4 border-b border-[#B5854B]/30">
                <MaxDailyLogo customLogoUrl={settings.logoUrl} className="w-24 h-auto mx-auto" />
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#77583C]">
                  CAFÉ COUNTER TABLET
                </p>
                <h2 className="mt-1 font-editorial italic text-2xl font-semibold text-[#141312]">
                  {settings.socialWelcomeTitle}
                </h2>
                <p className="mt-1 text-xs text-[#4B4743] leading-relaxed max-w-xs mx-auto">
                  {settings.socialWelcomeBody}
                </p>
              </div>

              {/* Official Google Reviews Card (Zero Fabricated Ratings) */}
              <div className="mt-4 rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/30 flex items-center justify-center">
                      <CafeIcon slug="social-reviews" size={22} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#141312]">
                        Google Reviews
                      </p>
                      {reviewData.configured && typeof reviewData.rating === "number" ? (
                        <p className="text-xs text-[#4B4743] flex items-center gap-1 mt-0.5">
                          <Star className="w-3.5 h-3.5 fill-[#B5854B] text-[#B5854B]" />
                          <span className="font-bold text-[#141312]">{reviewData.rating.toFixed(1)}</span>
                          {reviewData.userRatingCount ? (
                            <span>({reviewData.userRatingCount} verified reviews)</span>
                          ) : null}
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#625D57] mt-0.5">
                          {reviewsHref
                            ? "Share your café experience on Google"
                            : "Live Google Places rating ready once Place ID is set in Admin"}
                        </p>
                      )}
                    </div>
                  </div>

                  {reviewsHref ? (
                    <a
                      href={reviewsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("social_link_clicked", { platform: "google_reviews" })}
                      className="min-h-11 px-3.5 rounded-xl bg-[#141312] text-[#FAF6EE] text-xs font-semibold tracking-wider flex items-center gap-1.5 hover:bg-[#262422] transition shrink-0"
                    >
                      <span>Review</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9DFCE] text-[#77583C] font-semibold">
                      Pending Link
                    </span>
                  )}
                </div>
              </div>

              {/* Social Platform Buttons */}
              <div className="mt-3.5 space-y-2.5">
                {channels.map((ch) => {
                  const active = Boolean(ch.url && ch.url.trim().length > 0);
                  if (active) {
                    return (
                      <a
                        key={ch.id}
                        href={ch.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent("social_link_clicked", { platform: ch.id })}
                        className="min-h-14 px-4 py-3 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 hover:border-[#141312] hover:bg-[#F5EFE2] flex items-center justify-between gap-3 transition group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-10 h-10 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/25 flex items-center justify-center shrink-0">
                            <CafeIcon slug={ch.icon} size={22} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#141312]">{ch.label}</p>
                            <p className="text-xs text-[#625D57] truncate">{ch.subtitle}</p>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#77583C] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0" />
                      </a>
                    );
                  }

                  return (
                    <div
                      key={ch.id}
                      className="min-h-14 px-4 py-3 rounded-2xl bg-[#F5EFE2]/65 border border-dashed border-[#B5854B]/35 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/20 flex items-center justify-center shrink-0 opacity-75">
                          <CafeIcon slug={ch.icon} size={22} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#141312]">{ch.label}</p>
                          <p className="text-[11px] text-[#77583C] truncate">{ch.subtitle}</p>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9DFCE] text-[#625D57] font-semibold shrink-0">
                        Editable
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-center font-editorial italic text-sm text-[#163828]">
                {settings.sloganPrimary}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
