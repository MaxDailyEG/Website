"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Sparkles } from "lucide-react";
import type { StorefrontData } from "@/types/domain";
import { CustomerShell } from "@/components/common/CustomerShell";
import { CornerOrnaments, MastheadArch } from "@/components/branding/CornerOrnaments";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CafeIcon } from "@/components/icons/CafeIcon";
import {
  AnimatedGoldDivider,
  EditorialSectionReveal,
  ScrollProgressRibbon,
  TiltInteractiveCard,
} from "@/components/motion/MotionPrimitives";
import { trackEvent } from "@/lib/analytics/tracker";
import { assetUrl } from "@/lib/assets";

interface VisitExperienceProps {
  data: StorefrontData;
}

export function VisitExperience({ data }: VisitExperienceProps) {
  const { settings } = data;
  const [socialOpen, setSocialOpen] = useState(false);

  const hasMapsUrl = Boolean(settings.googleMapsUrl && settings.googleMapsUrl.trim());
  const hasPhone = Boolean(settings.phone && settings.phone.trim());
  const hasWhatsapp = Boolean(settings.whatsappUrl && settings.whatsappUrl.trim());
  const hasWifi = Boolean(settings.wifiNetwork && settings.wifiNetwork.trim());

  return (
    <CustomerShell
      settings={settings}
      externalSocialOpen={socialOpen}
      onExternalSocialClose={() => setSocialOpen(false)}
    >
      <ScrollProgressRibbon />

      <div className="max-w-4xl mx-auto px-4 pt-5 pb-10 space-y-5">
        {/* Header */}
        <EditorialSectionReveal className="text-center max-w-md mx-auto">
          <MastheadArch className="w-24 h-3.5 mb-2" />
          <MaxDailyLogo customLogoUrl={settings.logoUrl} className="w-28 h-auto mx-auto" />
          <p className="mt-2 font-mono-ledger text-[10px] font-medium uppercase tracking-[0.22em] text-[#77583C]">
            [VISIT & CONNECT]
          </p>
          <h1 className="mt-1 font-editorial italic text-3xl sm:text-4xl font-semibold text-[#141312]">
            Step Through Our Doors
          </h1>
          <AnimatedGoldDivider className="my-2.5" />
        </EditorialSectionReveal>

        {/* Hero Interior Photo Banner */}
        <EditorialSectionReveal delay={0.06}>
          <div className="relative rounded-[28px] overflow-hidden border border-[#B5854B]/45 bg-[#141312] aspect-[16/10] sm:aspect-[16/7]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={settings.visitBannerImageUrl || assetUrl("/images/cafe/cafe-espresso-bar.webp")}
              alt="MAX DAILY Espresso Bar Counter"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover opacity-88"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141312]/88 via-[#141312]/25 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="font-editorial italic text-lg text-[#D6B284]">
                  {settings.sloganPrimary}
                </p>
                <p className="font-mono-ledger text-[10px] uppercase tracking-[0.18em] text-[#FAF6EE]/85 mt-0.5">
                  {settings.taglinePrimary}
                </p>
              </div>
              <Link
                href="/#inside-max-daily"
                className="min-h-11 px-4 rounded-full bg-[#FAF6EE] text-[#141312] text-xs font-bold uppercase tracking-[0.16em] flex items-center gap-2 hover:bg-[#F5EFE2] transition pill-ledger-inset"
              >
                <Sparkles className="w-4 h-4 text-[#B5854B]" />
                <span>Inside Max Daily</span>
              </Link>
            </div>
          </div>
        </EditorialSectionReveal>

        {/* Editable Placeholder Notice When Unverified */}
        {!settings.businessInfoVerified && process.env.NEXT_PUBLIC_GITHUB_PAGES !== "true" && (
          <div className="rounded-2xl bg-[#F5EFE2] border border-dashed border-[#B5854B]/55 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#4B4743]">
              <strong className="text-[#141312]">Business Details Pending Confirmation:</strong>{" "}
              Address, hours, phone, and map URLs are ready to configure live in the Admin Dashboard.
            </p>
            <Link
              href="/admin/settings"
              className="font-mono-ledger text-xs font-medium uppercase tracking-wider text-[#77583C] hover:text-[#141312] underline"
            >
              Configure in Admin
            </Link>
          </div>
        )}

        {/* Main Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Location & Directions */}
          <EditorialSectionReveal delay={0.08}>
            <TiltInteractiveCard intensity={4} className="h-full">
              <div className="relative h-full rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6 flex flex-col justify-between studio-hairline-grid">
                <CornerOrnaments className="w-5 h-5" />
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/30 flex items-center justify-center">
                      <CafeIcon slug="visit-directions" size={22} />
                    </span>
                    <div>
                      <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#77583C]">
                        LOCATION
                      </p>
                      <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
                        Café Address
                      </h2>
                    </div>
                  </div>

                  <div className="mt-4 space-y-1 text-sm text-[#262422]">
                    <p className="font-medium">{settings.addressLine1}</p>
                    {settings.addressLine2 && (
                      <p className="text-[#4B4743]">{settings.addressLine2}</p>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  {hasMapsUrl ? (
                    <a
                      href={settings.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("google_maps_clicked")}
                      className="w-full min-h-12 px-5 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-[#262422] transition pill-ledger-inset"
                    >
                      <span>Get Directions</span>
                      <ExternalLink className="w-4 h-4 text-[#B5854B]" />
                    </a>
                  ) : (
                    <div className="w-full min-h-12 px-5 rounded-full bg-[#E9DFCE] text-[#625D57] font-mono-ledger text-[11px] uppercase tracking-[0.15em] flex items-center justify-center">
                      Google Maps Link Editable in Admin
                    </div>
                  )}
                </div>
              </div>
            </TiltInteractiveCard>
          </EditorialSectionReveal>

          {/* Opening Hours & Guest Wi-Fi */}
          <EditorialSectionReveal delay={0.14}>
            <TiltInteractiveCard intensity={4} className="h-full">
              <div className="relative h-full rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6 flex flex-col justify-between studio-hairline-grid">
                <CornerOrnaments className="w-5 h-5" />
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/30 flex items-center justify-center">
                      <CafeIcon slug="visit-hours" size={22} />
                    </span>
                    <div>
                      <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.2em] text-[#77583C]">
                        DAILY SCHEDULE
                      </p>
                      <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
                        Opening Hours
                      </h2>
                    </div>
                  </div>

                  <p className="mt-4 text-sm font-medium text-[#262422] leading-relaxed">
                    {settings.openingHours}
                  </p>

                  {hasWifi && (
                    <div className="mt-4 pt-3.5 border-t border-[#D4CFC7]/60 flex items-center gap-2.5">
                      <CafeIcon slug="visit-wifi" size={18} />
                      <p className="text-xs text-[#4B4743]">
                        Guest Wi-Fi: <strong className="text-[#141312]">{settings.wifiNetwork}</strong>
                        {settings.wifiPassword ? ` · Password: ${settings.wifiPassword}` : ""}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent("social_hub_opened", { source: "visit_page" });
                      setSocialOpen(true);
                    }}
                    className="w-full min-h-12 px-5 rounded-full bg-[#1B1511] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#262422] transition pill-ledger-inset cursor-pointer"
                  >
                    <CafeIcon slug="hotspot-social-tablet" size={18} className="brightness-0 invert" />
                    <span>Open Social & Reviews Hub</span>
                  </button>
                </div>
              </div>
            </TiltInteractiveCard>
          </EditorialSectionReveal>
        </div>

        {/* Contact & Social Actions Row */}
        <EditorialSectionReveal delay={0.18}>
          <div className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6">
            <p className="font-mono-ledger text-[10px] font-medium uppercase tracking-[0.22em] text-[#77583C] mb-3">
              DIRECT CONTACT & CHANNELS
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {hasPhone ? (
                <a
                  href={`tel:${settings.phone}`}
                  onClick={() => trackEvent("contact_action_clicked", { channel: "phone" })}
                  className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 hover:border-[#141312] flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2.5 text-xs font-semibold text-[#141312]">
                    <CafeIcon slug="visit-phone" size={20} />
                    <span>{settings.phone}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#77583C]" />
                </a>
              ) : (
                <div className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2]/60 border border-dashed border-[#B5854B]/35 flex items-center gap-2.5 text-xs text-[#625D57]">
                  <CafeIcon slug="visit-phone" size={20} />
                  <span>Phone editable in Admin</span>
                </div>
              )}

              {hasWhatsapp ? (
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("contact_action_clicked", { channel: "whatsapp" })}
                  className="min-h-14 px-4 rounded-2xl bg-[#E2EBE5] border border-[#163828]/25 hover:border-[#163828] flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2.5 text-xs font-semibold text-[#163828]">
                    <CafeIcon slug="social-whatsapp" size={20} />
                    <span>WhatsApp Us</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#163828]" />
                </a>
              ) : (
                <div className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2]/60 border border-dashed border-[#B5854B]/35 flex items-center gap-2.5 text-xs text-[#625D57]">
                  <CafeIcon slug="social-whatsapp" size={20} />
                  <span>WhatsApp editable in Admin</span>
                </div>
              )}

              {settings.instagramUrl ? (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("social_link_clicked", { platform: "instagram" })}
                  className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 hover:border-[#141312] flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2.5 text-xs font-semibold text-[#141312]">
                    <CafeIcon slug="social-instagram" size={20} />
                    <span>{settings.instagramHandle || "Instagram"}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#77583C]" />
                </a>
              ) : (
                <div className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2]/60 border border-dashed border-[#B5854B]/35 flex items-center gap-2.5 text-xs text-[#625D57]">
                  <CafeIcon slug="social-instagram" size={20} />
                  <span>Instagram editable in Admin</span>
                </div>
              )}

              {settings.facebookUrl ? (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("social_link_clicked", { platform: "facebook" })}
                  className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 hover:border-[#141312] flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2.5 text-xs font-semibold text-[#141312]">
                    <CafeIcon slug="social-facebook" size={20} />
                    <span>{settings.facebookHandle || "Facebook"}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#77583C]" />
                </a>
              ) : (
                <div className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2]/60 border border-dashed border-[#B5854B]/35 flex items-center gap-2.5 text-xs text-[#625D57]">
                  <CafeIcon slug="social-facebook" size={20} />
                  <span>Facebook editable in Admin</span>
                </div>
              )}

              {settings.tiktokUrl ? (
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("social_link_clicked", { platform: "tiktok" })}
                  className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 hover:border-[#141312] flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2.5 text-xs font-semibold text-[#141312]">
                    <CafeIcon slug="social-tiktok" size={20} />
                    <span>{settings.tiktokHandle || "TikTok"}</span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#77583C]" />
                </a>
              ) : (
                <div className="min-h-14 px-4 rounded-2xl bg-[#F5EFE2]/60 border border-dashed border-[#B5854B]/35 flex items-center gap-2.5 text-xs text-[#625D57]">
                  <CafeIcon slug="social-tiktok" size={20} />
                  <span>TikTok editable in Admin</span>
                </div>
              )}
            </div>
          </div>
        </EditorialSectionReveal>
      </div>
    </CustomerShell>
  );
}
