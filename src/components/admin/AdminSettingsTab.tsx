"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import type { ContentPanel, WebsiteSettings } from "@/types/domain";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface AdminSettingsTabProps {
  settings: WebsiteSettings;
  panels: Record<"brand_story" | "coffee_experience", ContentPanel>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function AdminSettingsTab({
  settings,
  panels,
  onRefresh,
  onNotify,
}: AdminSettingsTabProps) {
  const [form, setForm] = useState<WebsiteSettings>({ ...settings });
  const [storyPanel, setStoryPanel] = useState<ContentPanel>({ ...panels.brand_story });
  const [coffeePanel, setCoffeePanel] = useState<ContentPanel>({ ...panels.coffee_experience });
  const [saving, setSaving] = useState(false);

  const saveAllSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [sRes, p1Res, p2Res] = await Promise.all([
        fetch("/api/admin/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }),
        fetch("/api/admin/panels", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(storyPanel),
        }),
        fetch("/api/admin/panels", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(coffeePanel),
        }),
      ]);

      if (!sRes.ok || !p1Res.ok || !p2Res.ok) {
        onNotify("Failed saving one or more settings blocks.", true);
      } else {
        onNotify("Saved all website settings & story panels.");
        await onRefresh();
      }
    } catch {
      onNotify("Network error saving settings.", true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={saveAllSettings} className="space-y-6">
      {/* 1. Brand Identity, Logo & Hero */}
      <section className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6 space-y-4">
        <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
          1. Brand Identity, Logo & Slogans
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Brand Name
            </label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Established Text
            </label>
            <input
              type="text"
              value={form.establishedText}
              onChange={(e) => setForm({ ...form, establishedText: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Currency Code
            </label>
            <input
              type="text"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Primary Slogan
            </label>
            <input
              type="text"
              value={form.sloganPrimary}
              onChange={(e) => setForm({ ...form, sloganPrimary: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Secondary Slogan
            </label>
            <input
              type="text"
              value={form.sloganSecondary}
              onChange={(e) => setForm({ ...form, sloganSecondary: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Main Tagline
            </label>
            <input
              type="text"
              value={form.taglinePrimary}
              onChange={(e) => setForm({ ...form, taglinePrimary: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Breakfast Included Footer Note
            </label>
            <input
              type="text"
              value={form.breakfastFooterNote}
              onChange={(e) => setForm({ ...form, breakfastFooterNote: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ImageUploadField
            label="Custom Brand Logo (Leave blank for official vector stacked MAX DAILY SVG)"
            value={form.logoUrl}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
          />
          <ImageUploadField
            label="Intro & Hero Background Café Photograph"
            value={form.heroImageUrl}
            onChange={(url) => setForm({ ...form, heroImageUrl: url })}
          />
        </div>
      </section>

      {/* 2. Cinematic Intro, Home & Menu Cover Copy */}
      <section className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
            2. Cinematic Intro, Home & Menu Covers
          </h2>
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={form.introEnabled}
              onChange={(e) => setForm({ ...form, introEnabled: e.target.checked })}
            />
            <span>Play Cinematic Intro on First Visit</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Intro Eyebrow
            </label>
            <input
              type="text"
              value={form.introEyebrow}
              onChange={(e) => setForm({ ...form, introEyebrow: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Intro Headline
            </label>
            <input
              type="text"
              value={form.introHeadline}
              onChange={(e) => setForm({ ...form, introHeadline: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Intro CTA Label
            </label>
            <input
              type="text"
              value={form.introCtaLabel}
              onChange={(e) => setForm({ ...form, introCtaLabel: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Home Hero Headline
            </label>
            <input
              type="text"
              value={form.homeHeroTitle}
              onChange={(e) => setForm({ ...form, homeHeroTitle: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Home Hero Subtitle
            </label>
            <input
              type="text"
              value={form.homeHeroSubtitle}
              onChange={(e) => setForm({ ...form, homeHeroSubtitle: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Breakfast Chapter Cover Title
            </label>
            <input
              type="text"
              value={form.breakfastCoverTitle}
              onChange={(e) => setForm({ ...form, breakfastCoverTitle: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Drinks Chapter Cover Title
            </label>
            <input
              type="text"
              value={form.drinksCoverTitle}
              onChange={(e) => setForm({ ...form, drinksCoverTitle: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        </div>
      </section>

      {/* 3. Social Hub, Visit, Google Maps & Contact */}
      <section className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
              3. Visit Page, Social Hub & Google Reviews
            </h2>
            <p className="text-xs text-[#625D57]">
              Check &ldquo;Mark Business Info Verified&rdquo; once real address & hours are entered to enable LocalBusiness SEO schema.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-[#163828] cursor-pointer">
            <input
              type="checkbox"
              checked={form.businessInfoVerified}
              onChange={(e) => setForm({ ...form, businessInfoVerified: e.target.checked })}
            />
            <span>Mark Business Info Verified</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Address Line 1
            </label>
            <input
              type="text"
              value={form.addressLine1}
              onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              City / District (Line 2)
            </label>
            <input
              type="text"
              value={form.addressLine2}
              onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Opening Hours
            </label>
            <input
              type="text"
              value={form.openingHours}
              onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+20 ..."
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Instagram Handle
            </label>
            <input
              type="text"
              value={form.instagramHandle}
              onChange={(e) => setForm({ ...form, instagramHandle: e.target.value })}
              placeholder="@maxdaily..."
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Facebook URL
            </label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              WhatsApp URL
            </label>
            <input
              type="url"
              value={form.whatsappUrl}
              onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
              placeholder="https://wa.me/20..."
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Google Maps URL
            </label>
            <input
              type="url"
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              placeholder="https://maps.app.goo.gl/..."
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Google Reviews URL & Place ID
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="url"
                value={form.googleReviewsUrl}
                onChange={(e) => setForm({ ...form, googleReviewsUrl: e.target.value })}
                placeholder="Direct Reviews URL"
                className="min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
              />
              <input
                type="text"
                value={form.googlePlaceId}
                onChange={(e) => setForm({ ...form, googlePlaceId: e.target.value })}
                placeholder="ChIJ... Place ID"
                className="min-h-11 px-3 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Inside Max Daily Header & Editorial Story Panels */}
      <section className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6 space-y-4">
        <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
          4. Inside Max Daily Section Header & Editorial Panels
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Inside Section Eyebrow
            </label>
            <input
              type="text"
              value={form.insideSectionEyebrow}
              onChange={(e) => setForm({ ...form, insideSectionEyebrow: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Inside Section Title
            </label>
            <input
              type="text"
              value={form.insideSectionTitle}
              onChange={(e) => setForm({ ...form, insideSectionTitle: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Inside Section Subtitle
            </label>
            <input
              type="text"
              value={form.insideSectionSubtitle}
              onChange={(e) => setForm({ ...form, insideSectionSubtitle: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Brand Story Panel */}
          <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/30 p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#77583C]">
              Brand Story Editorial Card
            </p>
            <input
              type="text"
              value={storyPanel.title}
              onChange={(e) => setStoryPanel({ ...storyPanel, title: e.target.value })}
              placeholder="Panel title"
              className="w-full min-h-10 px-3 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/30 text-xs font-semibold"
            />
            <textarea
              rows={3}
              value={storyPanel.body}
              onChange={(e) => setStoryPanel({ ...storyPanel, body: e.target.value })}
              className="w-full p-3 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/30 text-xs"
            />
            <ImageUploadField
              label="Story Panel Photo (.webp)"
              value={storyPanel.imageUrl}
              onChange={(url) => setStoryPanel({ ...storyPanel, imageUrl: url })}
            />
          </div>

          {/* Coffee Experience Panel */}
          <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/30 p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#77583C]">
              Coffee Craft Editorial Card
            </p>
            <input
              type="text"
              value={coffeePanel.title}
              onChange={(e) => setCoffeePanel({ ...coffeePanel, title: e.target.value })}
              placeholder="Panel title"
              className="w-full min-h-10 px-3 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/30 text-xs font-semibold"
            />
            <textarea
              rows={3}
              value={coffeePanel.body}
              onChange={(e) => setCoffeePanel({ ...coffeePanel, body: e.target.value })}
              className="w-full p-3 rounded-xl bg-[#FAF6EE] border border-[#B5854B]/30 text-xs"
            />
            <ImageUploadField
              label="Coffee Bar Panel Photo (.webp)"
              value={coffeePanel.imageUrl}
              onChange={(url) => setCoffeePanel({ ...coffeePanel, imageUrl: url })}
            />
          </div>
        </div>
      </section>

      {/* 5. Analytics */}
      <section className="rounded-[24px] bg-[#FAF6EE] border border-[#B5854B]/40 p-5 sm:p-6 space-y-4">
        <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
          5. Analytics & Tracking
        </h2>
        <div className="max-w-md">
          <label className="block text-xs font-bold uppercase tracking-wider mb-1">
            Optional GA4 Measurement ID
          </label>
          <input
            type="text"
            value={form.ga4MeasurementId}
            onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value })}
            placeholder="G-XXXXXXXXXX"
            className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
          />
        </div>
      </section>

      <div className="sticky bottom-4 z-20 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="min-h-12 px-7 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.2em] shadow-xl flex items-center gap-2 hover:bg-[#262422] disabled:opacity-50 cursor-pointer"
        >
          <Save className="w-4 h-4 text-[#B5854B]" />
          <span>{saving ? "Saving All Changes..." : "Save All Website Settings"}</span>
        </button>
      </div>
    </form>
  );
}
