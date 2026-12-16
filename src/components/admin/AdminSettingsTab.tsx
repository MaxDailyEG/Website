"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Rocket, Save } from "lucide-react";
import type { ContentPanel, WebsiteSettings } from "@/types/domain";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

interface AdminSettingsTabProps {
  settings: WebsiteSettings;
  panels: Record<"brand_story" | "coffee_experience", ContentPanel>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
  onRegisterBeforePublish?: (fn: (() => Promise<boolean>) | null) => void;
}

export function AdminSettingsTab({
  settings,
  panels,
  onRefresh,
  onNotify,
  onRegisterBeforePublish,
}: AdminSettingsTabProps) {
  const [form, setForm] = useState<WebsiteSettings>({ ...settings });
  const [storyPanel, setStoryPanel] = useState<ContentPanel>({ ...panels.brand_story });
  const [coffeePanel, setCoffeePanel] = useState<ContentPanel>({ ...panels.coffee_experience });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ ...settings });
  }, [settings]);

  useEffect(() => {
    setStoryPanel({ ...panels.brand_story });
    setCoffeePanel({ ...panels.coffee_experience });
  }, [panels]);

  // GitHub Deploy Key / Live Publish State
  const [deployRepoUrl, setDeployRepoUrl] = useState("https://github.com/MaxDailyEG/Website.git");
  const [deployBranch, setDeployBranch] = useState("main");
  const [deployLiveUrl, setDeployLiveUrl] = useState("https://maxdailyeg.github.io/Website/");
  const [deployAuthMode, setDeployAuthMode] = useState<"token" | "ssh_key">("ssh_key");
  const [deployToken, setDeployToken] = useState("");
  const [deploySshKey, setDeploySshKey] = useState("");
  const [hasToken, setHasToken] = useState(false);
  const [envTokenConfigured, setEnvTokenConfigured] = useState(false);
  const [isServerlessDeploy, setIsServerlessDeploy] = useState(false);
  const [hasSshKey, setHasSshKey] = useState(false);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | undefined>(undefined);
  const [lastCommitSha, setLastCommitSha] = useState<string | undefined>(undefined);
  const [savingDeploy, setSavingDeploy] = useState(false);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    fetch("/api/admin/deploy", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return;
        setDeployRepoUrl(d.repoUrl || "https://github.com/MaxDailyEG/Website.git");
        setDeployBranch(d.branch || "main");
        setDeployLiveUrl(d.liveSiteUrl || "https://maxdailyeg.github.io/Website/");
        setDeployAuthMode(d.authMode || "ssh_key");
        setHasToken(Boolean(d.hasToken));
        setEnvTokenConfigured(Boolean(d.envTokenConfigured));
        setIsServerlessDeploy(Boolean(d.isServerless));
        setHasSshKey(Boolean(d.hasSshKey));
        setLastPublishedAt(d.lastPublishedAt);
        setLastCommitSha(d.lastCommitSha);
      })
      .catch(() => undefined);
  }, []);

  const handleSaveDeployConfig = async () => {
    setSavingDeploy(true);
    try {
      const res = await fetch("/api/admin/deploy", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl: deployRepoUrl,
          branch: deployBranch,
          liveSiteUrl: deployLiveUrl,
          authMode: deployAuthMode,
          ...(deployToken.trim() ? { githubToken: deployToken.trim() } : {}),
          ...(deploySshKey.trim() ? { sshPrivateKey: deploySshKey.trim() } : {}),
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        onNotify(d.error || "Failed saving Deploy Key settings.", true);
      } else {
        setHasToken(Boolean(d.hasToken));
        setEnvTokenConfigured(Boolean(d.envTokenConfigured));
        setIsServerlessDeploy(Boolean(d.isServerless));
        setHasSshKey(Boolean(d.hasSshKey));
        setDeployToken("");
        setDeploySshKey("");
        onNotify("Saved GitHub Deploy Key configuration securely.");
      }
    } catch {
      onNotify("Network error saving Deploy Key settings.", true);
    } finally {
      setSavingDeploy(false);
    }
  };

  const handlePublishNow = async () => {
    setPublishing(true);
    try {
      const res = await fetch("/api/admin/deploy", { method: "POST" });
      const d = await res.json();
      if (!res.ok) {
        onNotify(d.error || "Publish failed.", true);
      } else {
        setLastPublishedAt(d.publishedAt);
        setLastCommitSha(d.commitSha);
        onNotify(`Published (${d.commitSha})! Live site rebuilding at ${d.liveSiteUrl} (~60s).`);
      }
    } catch {
      onNotify("Network error publishing live.", true);
    } finally {
      setPublishing(false);
    }
  };

  const persistAllSettings = useCallback(async (): Promise<boolean> => {
    setSaving(true);
    try {
      const sRes = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!sRes.ok) {
        const err = await sRes.json().catch(() => ({}));
        onNotify(`Settings error: ${err.error || sRes.status}`, true);
        return false;
      }

      const p1Res = await fetch("/api/admin/panels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(storyPanel),
      });
      if (!p1Res.ok) {
        const err = await p1Res.json().catch(() => ({}));
        onNotify(`Brand Story error: ${err.error || p1Res.status}`, true);
        return false;
      }

      const p2Res = await fetch("/api/admin/panels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coffeePanel),
      });
      if (!p2Res.ok) {
        const err = await p2Res.json().catch(() => ({}));
        onNotify(`Coffee Panel error: ${err.error || p2Res.status}`, true);
        return false;
      }

      onNotify("Saved all website settings & story panels.");
      await onRefresh();
      return true;
    } catch {
      onNotify("Network error saving settings.", true);
      return false;
    } finally {
      setSaving(false);
    }
  }, [form, storyPanel, coffeePanel, onNotify, onRefresh]);

  useEffect(() => {
    if (!onRegisterBeforePublish) return;
    onRegisterBeforePublish(persistAllSettings);
    return () => onRegisterBeforePublish(null);
  }, [onRegisterBeforePublish, persistAllSettings]);

  const saveAllSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistAllSettings();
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
              Intro Subheadline
            </label>
            <input
              type="text"
              value={form.introSubheadline}
              onChange={(e) => setForm({ ...form, introSubheadline: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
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
              Breakfast Chapter Subtitle
            </label>
            <input
              type="text"
              value={form.breakfastCoverSubtitle}
              onChange={(e) => setForm({ ...form, breakfastCoverSubtitle: e.target.value })}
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
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Drinks Chapter Subtitle
            </label>
            <input
              type="text"
              value={form.drinksCoverSubtitle}
              onChange={(e) => setForm({ ...form, drinksCoverSubtitle: e.target.value })}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <ImageUploadField
            label="Home Hero Loop Photo (.webp)"
            value={form.homeBannerImageUrl}
            onChange={(url) => setForm({ ...form, homeBannerImageUrl: url })}
          />
          <ImageUploadField
            label="Breakfast Chapter Card Image (.webp)"
            value={form.breakfastCoverImageUrl}
            onChange={(url) => setForm({ ...form, breakfastCoverImageUrl: url })}
          />
          <ImageUploadField
            label="Drinks & Desserts Card Image (.webp)"
            value={form.drinksCoverImageUrl}
            onChange={(url) => setForm({ ...form, drinksCoverImageUrl: url })}
            helperText="Upload a new drink photo or enter /images/menu/<slug>.webp (e.g. iced-spanish-latte.webp, v60.webp, tiramisu-latte.webp)."
          />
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
              Facebook Handle
            </label>
            <input
              type="text"
              value={form.facebookHandle}
              onChange={(e) => setForm({ ...form, facebookHandle: e.target.value })}
              placeholder="MaxDaily.EG"
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              TikTok URL
            </label>
            <input
              type="url"
              value={form.tiktokUrl}
              onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
              placeholder="https://tiktok.com/@..."
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              TikTok Handle
            </label>
            <input
              type="text"
              value={form.tiktokHandle}
              onChange={(e) => setForm({ ...form, tiktokHandle: e.target.value })}
              placeholder="@maxdaily.eg"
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
        <div className="pt-2">
          <ImageUploadField
            label="Visit Page Banner Photo (.webp)"
            value={form.visitBannerImageUrl}
            onChange={(url) => setForm({ ...form, visitBannerImageUrl: url })}
            helperText="Displayed at the top of /visit (Step Through Our Doors)."
          />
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
        <div>
          <h2 className="font-editorial italic text-2xl font-semibold text-[#141312]">
            5. Analytics &amp; Tracking
          </h2>
          <p className="text-xs text-[#625D57] mt-0.5">
            Loaded non-blocking across all customer pages (excluded from /admin) and paired with the built-in Visitor Counter.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              GA4 Measurement ID
            </label>
            <input
              type="text"
              value={form.ga4MeasurementId}
              onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value })}
              placeholder="G-WXSJDV5WPH"
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-mono-ledger"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Google Tag Manager ID
            </label>
            <input
              type="text"
              value={form.gtmContainerId || ""}
              onChange={(e) => setForm({ ...form, gtmContainerId: e.target.value })}
              placeholder="GTM-NNDCGK9M"
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-mono-ledger"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Microsoft Clarity Project ID
            </label>
            <input
              type="text"
              value={form.clarityProjectId || ""}
              onChange={(e) => setForm({ ...form, clarityProjectId: e.target.value })}
              placeholder="ztz9jwouoy"
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs font-mono-ledger"
            />
          </div>
        </div>
      </section>

      {/* 6. GitHub Deploy Key & One-Click Live Publish */}
      <section className="rounded-[24px] bg-[#FAF6EE] border border-[#163828]/35 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial italic text-2xl font-semibold text-[#141312] flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#163828]" />
              <span>6. GitHub Pages Sync &amp; Live Publish</span>
            </h2>
            <p className="text-xs text-[#625D57] mt-0.5">
              Sync Admin edits &amp; WebP uploads straight to{" "}
              <span className="font-mono-ledger">{deployLiveUrl}</span> via GitHub Actions (~60s rebuild).
            </p>
          </div>
          {(hasSshKey || hasToken || envTokenConfigured) && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E2EBE5] text-[#163828] text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {envTokenConfigured
                  ? "Connected via GITHUB_TOKEN"
                  : deployAuthMode === "ssh_key" && hasSshKey
                  ? "SSH Deploy Key Saved"
                  : hasToken
                  ? "GitHub Token Saved"
                  : "Configured"}
              </span>
            </span>
          )}
        </div>

        {isServerlessDeploy ? (
          <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 p-4 text-xs text-[#4B4743] space-y-2">
            <p>
              <strong className="text-[#141312]">Cloud Sync Mode (Vercel → GitHub Pages):</strong>{" "}
              {envTokenConfigured
                ? "GITHUB_TOKEN is active in Vercel. Clicking Publish to GitHub commits src/data/published-store.json to MaxDailyEG/Website (main) and triggers GitHub Pages rebuild."
                : "Set GITHUB_TOKEN (GitHub Fine-Grained PAT with Contents: Read & Write on MaxDailyEG/Website) in Vercel Project Settings → Environment Variables to enable 1-click GitHub Pages sync."}
            </p>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                disabled={publishing}
                onClick={handlePublishNow}
                className="min-h-11 px-5 rounded-full bg-[#163828] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.16em] flex items-center gap-2 hover:bg-[#23503B] disabled:opacity-50 cursor-pointer"
              >
                <Rocket className="w-4 h-4 text-[#D6B284]" />
                <span>{publishing ? "Syncing..." : "Publish to GitHub Now"}</span>
              </button>
            </div>
          </div>
        ) : (
          <>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              GitHub Repository URL
            </label>
            <input
              type="text"
              value={deployRepoUrl}
              onChange={(e) => setDeployRepoUrl(e.target.value)}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Branch
            </label>
            <input
              type="text"
              value={deployBranch}
              onChange={(e) => setDeployBranch(e.target.value)}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              Live Public URL
            </label>
            <input
              type="url"
              value={deployLiveUrl}
              onChange={(e) => setDeployLiveUrl(e.target.value)}
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setDeployAuthMode("ssh_key")}
            className={`min-h-10 px-4 rounded-full text-xs font-bold border cursor-pointer transition ${
              deployAuthMode === "ssh_key"
                ? "bg-[#141312] text-[#FAF6EE] border-[#141312]"
                : "bg-[#F5EFE2] text-[#141312] border-[#B5854B]/35"
            }`}
          >
            SSH Deploy Key (Recommended)
          </button>
          <button
            type="button"
            onClick={() => setDeployAuthMode("token")}
            className={`min-h-10 px-4 rounded-full text-xs font-bold border cursor-pointer transition ${
              deployAuthMode === "token"
                ? "bg-[#141312] text-[#FAF6EE] border-[#141312]"
                : "bg-[#F5EFE2] text-[#141312] border-[#B5854B]/35"
            }`}
          >
            GitHub Token (PAT)
          </button>
        </div>

        {deployAuthMode === "ssh_key" ? (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              SSH Deploy Private Key (stored locally in gitignored /data/deploy_key)
            </label>
            <textarea
              rows={4}
              value={deploySshKey}
              onChange={(e) => setDeploySshKey(e.target.value)}
              placeholder={
                hasSshKey
                  ? "Deploy key already saved securely. Paste a new key only to replace it."
                  : "-----BEGIN OPENSSH PRIVATE KEY-----\n...\n-----END OPENSSH PRIVATE KEY-----"
              }
              className="w-full p-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 font-mono-ledger text-xs"
            />
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">
              GitHub Personal Access Token (stored locally in gitignored /data/deploy-config.json)
            </label>
            <input
              type="password"
              value={deployToken}
              onChange={(e) => setDeployToken(e.target.value)}
              placeholder={
                hasToken
                  ? "Token already saved securely. Paste a new token only to replace it."
                  : "ghp_..."
              }
              className="w-full min-h-11 px-3.5 rounded-xl bg-[#F5EFE2] border border-[#B5854B]/35 text-xs"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-[#625D57]">
            {lastPublishedAt ? (
              <span>
                Last published: <strong>{new Date(lastPublishedAt).toLocaleString()}</strong> (
                <code className="text-[#141312]">{lastCommitSha}</code>)
              </span>
            ) : (
              <span>Not published from Admin yet.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={savingDeploy}
              onClick={handleSaveDeployConfig}
              className="min-h-11 px-4 rounded-full bg-[#E9DFCE] text-[#141312] text-xs font-bold uppercase tracking-wider hover:bg-[#D9C8AD] disabled:opacity-50 cursor-pointer"
            >
              {savingDeploy ? "Saving Key..." : "Save Deploy Key"}
            </button>
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublishNow}
              className="min-h-11 px-5 rounded-full bg-[#163828] text-[#FAF6EE] text-xs font-bold uppercase tracking-[0.16em] flex items-center gap-2 hover:bg-[#23503B] disabled:opacity-50 cursor-pointer"
            >
              <Rocket className="w-4 h-4 text-[#D6B284]" />
              <span>{publishing ? "Publishing..." : "Publish Live Now"}</span>
            </button>
          </div>
        </div>
          </>
        )}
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
