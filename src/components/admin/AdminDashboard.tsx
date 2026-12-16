"use client";

import React, { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Cloud, ExternalLink, LogOut, Rocket } from "lucide-react";
import type { StorefrontData } from "@/types/domain";
import { MaxDailyLogo } from "@/components/branding/MaxDailyLogo";
import { CafeIcon } from "@/components/icons/CafeIcon";
import { AdminOverviewTab } from "@/components/admin/AdminOverviewTab";
import { AdminAnalyticsTab } from "@/components/admin/AdminAnalyticsTab";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminCategoriesTab } from "@/components/admin/AdminCategoriesTab";
import { AdminInsideTab } from "@/components/admin/AdminInsideTab";
import { AdminSettingsTab } from "@/components/admin/AdminSettingsTab";

export type AdminTabKey =
  | "overview"
  | "analytics"
  | "products"
  | "categories"
  | "inside"
  | "settings";

interface AdminDashboardProps {
  initialStore: StorefrontData;
  adminEmail: string;
  initialTab?: AdminTabKey;
}

const TABS: Array<{ key: AdminTabKey; label: string; href: string; icon: string }> = [
  { key: "overview", label: "Overview", href: "/admin", icon: "nav-home" },
  { key: "analytics", label: "Analytics", href: "/admin/analytics", icon: "lucide-analytics" },
  { key: "products", label: "Products", href: "/admin/products", icon: "cat-hot-drinks" },
  { key: "categories", label: "Categories & Extras", href: "/admin/categories", icon: "cat-croissants" },
  { key: "inside", label: "Inside Max Daily", href: "/admin/inside", icon: "hotspot-brand-story" },
  { key: "settings", label: "Brand & Site CMS", href: "/admin/settings", icon: "hotspot-coffee-bar" },
];

export function AdminDashboard({
  initialStore,
  adminEmail,
  initialTab = "overview",
}: AdminDashboardProps) {
  const router = useRouter();
  const [store, setStore] = useState<StorefrontData>(initialStore);
  const [activeTab, setActiveTab] = useState<AdminTabKey>(initialTab);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);
  const beforePublishRef = useRef<(() => Promise<boolean>) | null>(null);

  const registerBeforePublish = useCallback((fn: (() => Promise<boolean>) | null) => {
    beforePublishRef.current = fn;
  }, []);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3400);
  }, []);

  const refreshStore = useCallback(async () => {
    const res = await fetch("/api/admin/store", { cache: "no-store" });
    if (res.ok) {
      const latest = (await res.json()) as StorefrontData;
      setStore(latest);
    }
  }, []);

  const handleTabSwitch = (key: AdminTabKey) => {
    setActiveTab(key);
    const target = TABS.find((t) => t.key === key);
    if (target) {
      window.history.replaceState(null, "", target.href);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const handlePublishLive = async () => {
    setPublishing(true);
    try {
      if (beforePublishRef.current) {
        const savedOk = await beforePublishRef.current();
        if (!savedOk) {
          setPublishing(false);
          return;
        }
      }
      const res = await fetch("/api/admin/deploy", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Publish failed. Check Deploy Key in Brand & Site CMS.", true);
      } else if (!data.changed) {
        notify(
          `GitHub Pages (${data.commitSha}) is already up to date with your latest edits.`
        );
      } else {
        notify(
          `Synced to GitHub (${data.commitSha})! maxdailyeg.github.io/Website rebuilding (~60s).`
        );
      }
    } catch {
      notify("Network error publishing to GitHub.", true);
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="relative z-10 min-h-dvh flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 backdrop-blur-md border-b border-[#B5854B]/35">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <MaxDailyLogo customLogoUrl={store.settings.logoUrl} className="w-20 h-auto" />
            <span className="h-5 w-px bg-[#B5854B]/35" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#77583C]">
                ADMIN STUDIO
              </p>
              <p className="text-[11px] text-[#625D57] hidden sm:block">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {store.storageAdapter === "supabase" && (
              <span className="hidden md:inline-flex min-h-10 px-3 rounded-full bg-[#E2EBE5] border border-[#163828]/25 text-[#163828] text-[11px] font-bold items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5" />
                <span>Supabase Cloud</span>
              </span>
            )}
            <button
              type="button"
              disabled={publishing}
              onClick={handlePublishLive}
              title="Sync current Admin edits to GitHub Pages (maxdailyeg.github.io/Website)"
              className="min-h-10 px-3.5 rounded-full bg-[#163828] text-[#FAF6EE] text-xs font-bold flex items-center gap-1.5 hover:bg-[#23503B] disabled:opacity-50 transition cursor-pointer"
            >
              <Rocket className="w-3.5 h-3.5 text-[#D6B284]" />
              <span>
                {publishing
                  ? "Syncing..."
                  : store.storageAdapter === "supabase"
                  ? "Publish to GitHub"
                  : "Publish Live"}
              </span>
            </button>
            <Link
              href="/"
              target="_blank"
              className="min-h-10 px-3.5 rounded-full bg-[#F5EFE2] border border-[#B5854B]/40 text-xs font-semibold text-[#141312] flex items-center gap-1.5 hover:bg-[#E9DFCE] transition"
            >
              <span>Live Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#77583C]" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-10 px-3.5 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#262422] transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#B5854B]" />
              <span className="hidden xs:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => handleTabSwitch(t.key)}
                className={`shrink-0 min-h-10 px-4 rounded-full text-xs font-bold border flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? "bg-[#141312] text-[#FAF6EE] border-[#141312]"
                    : "bg-[#F5EFE2] text-[#141312] border-[#B5854B]/35 hover:bg-[#E9DFCE]"
                }`}
              >
                {t.icon === "lucide-analytics" ? (
                  <BarChart3 className={`w-4 h-4 ${active ? "text-[#B5854B]" : "text-[#77583C]"}`} />
                ) : (
                  <CafeIcon
                    slug={t.icon}
                    size={16}
                    className={active ? "brightness-0 invert" : ""}
                  />
                )}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "overview" && (
          <AdminOverviewTab store={store} onNavigateTab={handleTabSwitch} />
        )}
        {activeTab === "analytics" && (
          <AdminAnalyticsTab
            settings={store.settings}
            onNavigateSettings={() => handleTabSwitch("settings")}
          />
        )}
        {activeTab === "products" && (
          <AdminProductsTab
            products={store.products}
            categories={store.categories}
            currency={store.settings.currency}
            onRefresh={refreshStore}
            onNotify={notify}
          />
        )}
        {activeTab === "categories" && (
          <AdminCategoriesTab
            categories={store.categories}
            extras={store.extras}
            currency={store.settings.currency}
            onRefresh={refreshStore}
            onNotify={notify}
          />
        )}
        {activeTab === "inside" && (
          <AdminInsideTab
            posts={store.insidePosts}
            onRefresh={refreshStore}
            onNotify={notify}
          />
        )}
        {activeTab === "settings" && (
          <AdminSettingsTab
            settings={store.settings}
            panels={store.panels}
            onRefresh={refreshStore}
            onNotify={notify}
            onRegisterBeforePublish={registerBeforePublish}
          />
        )}
      </main>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold ${
            toast.isError
              ? "bg-[#9B2C2C] text-[#FAF6EE] border-[#9B2C2C]"
              : "bg-[#141312] text-[#FAF6EE] border-[#B5854B]"
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
