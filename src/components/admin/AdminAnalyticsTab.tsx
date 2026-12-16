"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  ExternalLink,
  Eye,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
} from "lucide-react";
import type { WebsiteSettings } from "@/types/domain";

interface AnalyticsApiResponse {
  storageAdapter: "supabase" | "local";
  tableReady: boolean;
  totalPageviews: number;
  uniqueVisitors: number;
  todayVisits: number;
  last7DaysVisits: number;
  activeNow: number;
  deviceBreakdown: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  dailySeries: Array<{
    date: string;
    label: string;
    visits: number;
    uniqueVisitors: number;
  }>;
  topPages: Array<{ path: string; count: number }>;
  topProducts: Array<{ slug: string; name: string; count: number }>;
  topConversions: Array<{ label: string; count: number }>;
  recentEvents: Array<{
    id: string;
    eventName: string;
    path: string;
    deviceType: "mobile" | "tablet" | "desktop";
    itemSlug?: string;
    createdAt: string;
  }>;
  generatedAt: string;
  integrations: {
    ga4MeasurementId: string;
    gtmContainerId: string;
    clarityProjectId: string;
    ga4DashboardUrl: string;
    gtmDashboardUrl: string;
    clarityDashboardUrl: string;
  };
}

interface AdminAnalyticsTabProps {
  settings: WebsiteSettings;
  onNavigateSettings?: () => void;
}

export function AdminAnalyticsTab({ settings, onNavigateSettings }: AdminAnalyticsTabProps) {
  const [data, setData] = useState<AnalyticsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/analytics", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load analytics data.");
      const json = (await res.json()) as AnalyticsApiResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load analytics.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(false);
  }, [loadAnalytics]);

  const ga4Id = data?.integrations.ga4MeasurementId || settings.ga4MeasurementId || "";
  const gtmId = data?.integrations.gtmContainerId || settings.gtmContainerId || "";
  const clarityId = data?.integrations.clarityProjectId || settings.clarityProjectId || "";
  const clarityUrl =
    data?.integrations.clarityDashboardUrl ||
    (clarityId
      ? `https://clarity.microsoft.com/projects/view/${clarityId}/dashboard`
      : "https://clarity.microsoft.com/");
  const ga4Url =
    data?.integrations.ga4DashboardUrl || "https://analytics.google.com/analytics/web/";
  const gtmUrl = data?.integrations.gtmDashboardUrl || "https://tagmanager.google.com/";

  const totalDeviceViews = data
    ? data.deviceBreakdown.mobile + data.deviceBreakdown.tablet + data.deviceBreakdown.desktop
    : 0;
  const mobilePct =
    totalDeviceViews > 0 ? Math.round((data!.deviceBreakdown.mobile / totalDeviceViews) * 100) : 0;
  const tabletPct =
    totalDeviceViews > 0 ? Math.round((data!.deviceBreakdown.tablet / totalDeviceViews) * 100) : 0;
  const desktopPct =
    totalDeviceViews > 0 ? Math.max(0, 100 - mobilePct - tabletPct) : 0;

  const maxDailyVisits = data
    ? Math.max(1, ...data.dailySeries.map((d) => d.visits))
    : 1;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/40 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#77583C]">
            LIVE VISITOR INTELLIGENCE
          </p>
          <h1 className="font-editorial italic text-2xl sm:text-3xl font-semibold text-[#141312] mt-0.5">
            Visitor Counter &amp; Analytics
          </h1>
          <p className="text-xs text-[#625D57] mt-1">
            Private real-time traffic metrics paired with Google Analytics 4, Google Tag Manager &amp; Microsoft Clarity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E2EBE5] text-[#163828] text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#163828] animate-pulse" />
              {data.storageAdapter === "supabase" ? "Supabase Live Cloud" : "Local Server Counter"}
            </span>
          )}
          <button
            type="button"
            disabled={refreshing}
            onClick={() => loadAnalytics(true)}
            className="min-h-10 px-4 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#262422] disabled:opacity-50 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#B5854B] ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
        </div>
      </div>

      {data && !data.tableReady && (
        <div className="rounded-2xl bg-[#FFF8EB] border border-[#B5854B] p-4 text-xs text-[#5A3D1E]">
          <strong>Supabase Migration Pending:</strong> Run{" "}
          <code className="px-1.5 py-0.5 rounded bg-[#F5EFE2] text-[#141312]">
            supabase/migrations/004_analytics_events.sql
          </code>{" "}
          in your Supabase SQL Editor so live visitor counts persist across deployments.
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-[#FDECEC] border border-[#9B2C2C]/40 p-4 text-xs text-[#9B2C2C] font-semibold">
          {error}
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="rounded-2xl bg-[#FAF6EE] border border-[#163828]/40 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#163828]">
              Active Now
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#163828]">
              <span className="w-2 h-2 rounded-full bg-[#163828] animate-pulse" />
              5m
            </span>
          </div>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#141312]">
            {loading ? "—" : data?.activeNow ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#625D57]">Live visitors</p>
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#77583C]">
              Today
            </span>
            <Activity className="w-4 h-4 text-[#B5854B]" />
          </div>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#141312]">
            {loading ? "—" : data?.todayVisits ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#625D57]">Pageviews today</p>
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#77583C]">
              Last 7 Days
            </span>
            <TrendingUp className="w-4 h-4 text-[#B5854B]" />
          </div>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#141312]">
            {loading ? "—" : data?.last7DaysVisits ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#625D57]">Rolling weekly views</p>
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#77583C]">
              Total Views
            </span>
            <Eye className="w-4 h-4 text-[#B5854B]" />
          </div>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#141312]">
            {loading ? "—" : data?.totalPageviews ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#625D57]">All-time recorded</p>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#77583C]">
              Unique Visitors
            </span>
            <Users className="w-4 h-4 text-[#B5854B]" />
          </div>
          <p className="mt-2 font-editorial text-3xl font-bold text-[#141312]">
            {loading ? "—" : data?.uniqueVisitors ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#625D57]">
            {totalDeviceViews > 0 ? `${mobilePct}% mobile traffic` : "Anonymous browser IDs"}
          </p>
        </div>
      </div>

      {/* Connected Google & Microsoft Clarity Integrations */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/40 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial italic text-xl font-semibold text-[#141312]">
              Connected Tracking Platforms
            </h2>
            <p className="text-xs text-[#625D57]">
              Installed cleanly with non-blocking scripts across all customer pages (excluded from /admin).
            </p>
          </div>
          {onNavigateSettings && (
            <button
              type="button"
              onClick={onNavigateSettings}
              className="text-xs font-bold text-[#77583C] hover:text-[#141312] underline underline-offset-4 cursor-pointer"
            >
              Edit IDs in Settings
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* GA4 */}
          <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#141312]">
                  Google Analytics 4
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    ga4Id ? "bg-[#E2EBE5] text-[#163828]" : "bg-[#E9DFCE] text-[#77583C]"
                  }`}
                >
                  {ga4Id ? "Active" : "Not Set"}
                </span>
              </div>
              <p className="mt-2 font-mono-ledger text-xs text-[#4B4743]">
                {ga4Id || "No Measurement ID"}
              </p>
              <p className="mt-1 text-[11px] text-[#625D57]">
                Realtime traffic, acquisition sources, geography &amp; menu events.
              </p>
            </div>
            <a
              href={ga4Url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-10 px-3.5 rounded-full bg-[#141312] text-[#FAF6EE] text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:bg-[#262422] transition"
            >
              <span>Open GA4 Realtime</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#B5854B]" />
            </a>
          </div>

          {/* Microsoft Clarity */}
          <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#141312]">
                  Microsoft Clarity
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    clarityId ? "bg-[#E2EBE5] text-[#163828]" : "bg-[#E9DFCE] text-[#77583C]"
                  }`}
                >
                  {clarityId ? "Active" : "Not Set"}
                </span>
              </div>
              <p className="mt-2 font-mono-ledger text-xs text-[#4B4743]">
                {clarityId || "No Project ID"}
              </p>
              <p className="mt-1 text-[11px] text-[#625D57]">
                Click heatmaps, scroll depth &amp; anonymous mobile session replays.
              </p>
            </div>
            <a
              href={clarityUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-10 px-3.5 rounded-full bg-[#163828] text-[#FAF6EE] text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:bg-[#23503B] transition"
            >
              <span>Open Clarity Heatmaps</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#D6B284]" />
            </a>
          </div>

          {/* Google Tag Manager */}
          <div className="rounded-2xl bg-[#F5EFE2] border border-[#B5854B]/35 p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#141312]">
                  Google Tag Manager
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    gtmId ? "bg-[#E2EBE5] text-[#163828]" : "bg-[#E9DFCE] text-[#77583C]"
                  }`}
                >
                  {gtmId ? "Active" : "Not Set"}
                </span>
              </div>
              <p className="mt-2 font-mono-ledger text-xs text-[#4B4743]">
                {gtmId || "No Container ID"}
              </p>
              <p className="mt-1 text-[11px] text-[#625D57]">
                Central tag container for Meta Pixel, TikTok Pixel &amp; custom campaigns.
              </p>
            </div>
            <a
              href={gtmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-10 px-3.5 rounded-full bg-[#FAF6EE] border border-[#B5854B]/50 text-[#141312] text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 hover:bg-[#E9DFCE] transition"
            >
              <span>Open Tag Manager</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#77583C]" />
            </a>
          </div>
        </div>
      </div>

      {/* 7-Day Traffic Chart + Device Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 7-Day Bar Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#77583C]">
                7-Day Traffic Trend
              </h2>
              <p className="text-[11px] text-[#625D57] mt-0.5">
                Daily pageviews &amp; unique visitors recorded on this deployment.
              </p>
            </div>
            <BarChart3 className="w-4 h-4 text-[#B5854B]" />
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {(data?.dailySeries || []).map((day) => {
              const heightPct = Math.max(6, Math.round((day.visits / maxDailyVisits) * 100));
              return (
                <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-bold text-[#141312]">{day.visits}</span>
                  <div className="w-full max-w-[38px] flex-1 flex items-end">
                    <div
                      title={`${day.label}: ${day.visits} views, ${day.uniqueVisitors} unique`}
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-t-xl bg-gradient-to-t from-[#141312] to-[#B5854B] transition-all duration-500"
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-[#625D57] text-center leading-tight">
                    {day.label.split(",")[0]}
                  </span>
                </div>
              );
            })}
            {!loading && (!data || data.dailySeries.length === 0) && (
              <div className="col-span-7 text-center text-xs text-[#625D57] py-12">
                No traffic recorded yet. Open the live site to see visits appear in real time.
              </div>
            )}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#77583C]">
              Device Breakdown
            </h2>
            <p className="text-[11px] text-[#625D57] mt-0.5">
              Mobile-first usage split across visitors.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#141312]">
                    <Smartphone className="w-3.5 h-3.5 text-[#163828]" /> Mobile
                  </span>
                  <span className="font-mono-ledger font-bold text-[#141312]">
                    {mobilePct}% ({data?.deviceBreakdown.mobile ?? 0})
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E9DFCE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#163828] transition-all"
                    style={{ width: `${mobilePct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#141312]">
                    <Monitor className="w-3.5 h-3.5 text-[#141312]" /> Desktop
                  </span>
                  <span className="font-mono-ledger font-bold text-[#141312]">
                    {desktopPct}% ({data?.deviceBreakdown.desktop ?? 0})
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E9DFCE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#141312] transition-all"
                    style={{ width: `${desktopPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#141312]">
                    <Tablet className="w-3.5 h-3.5 text-[#B5854B]" /> Tablet
                  </span>
                  <span className="font-mono-ledger font-bold text-[#141312]">
                    {tabletPct}% ({data?.deviceBreakdown.tablet ?? 0})
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E9DFCE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#B5854B] transition-all"
                    style={{ width: `${tabletPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <p className="mt-5 pt-3 border-t border-[#D4CFC7]/60 text-[11px] text-[#625D57]">
            Updated {data ? new Date(data.generatedAt).toLocaleTimeString() : "—"}
          </p>
        </div>
      </div>

      {/* Top Pages / Top Viewed Products / Social & Contact Conversions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-5">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#77583C] mb-3">
            Top Pages
          </h3>
          {data && data.topPages.length > 0 ? (
            <ul className="space-y-2">
              {data.topPages.map((row) => (
                <li
                  key={row.path}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#D4CFC7]/40 last:border-0"
                >
                  <span className="font-mono-ledger text-[#141312] truncate pr-2">{row.path}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F5EFE2] font-bold text-[#141312]">
                    {row.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#625D57]">No pageviews recorded yet.</p>
          )}
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-5">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#77583C] mb-3">
            Top Viewed Menu Items
          </h3>
          {data && data.topProducts.length > 0 ? (
            <ul className="space-y-2">
              {data.topProducts.map((row) => (
                <li
                  key={row.slug}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#D4CFC7]/40 last:border-0"
                >
                  <span className="font-semibold text-[#141312] truncate pr-2">{row.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#F5EFE2] font-bold text-[#77583C]">
                    {row.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#625D57]">Tap any product on the menu to track interest.</p>
          )}
        </div>

        <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-5">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#77583C] mb-3">
            Social &amp; Menu Actions
          </h3>
          {data && data.topConversions.length > 0 ? (
            <ul className="space-y-2">
              {data.topConversions.map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-[#D4CFC7]/40 last:border-0"
                >
                  <span className="font-semibold text-[#141312] truncate pr-2">{row.label}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#E2EBE5] font-bold text-[#163828]">
                    {row.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#625D57]">No clicks recorded yet.</p>
          )}
        </div>
      </div>

      {/* Recent Live Activity */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-5">
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#77583C] mb-3">
          Recent Visitor Activity
        </h3>
        {data && data.recentEvents.length > 0 ? (
          <div className="divide-y divide-[#D4CFC7]/50 max-h-72 overflow-y-auto">
            {data.recentEvents.map((ev) => (
              <div
                key={ev.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded-full bg-[#F5EFE2] border border-[#B5854B]/30 font-mono-ledger text-[10px] font-bold text-[#141312]">
                    {ev.eventName}
                  </span>
                  <span className="font-mono-ledger text-[#4B4743] truncate">
                    {ev.path}
                    {ev.itemSlug ? ` · ${ev.itemSlug}` : ""}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-[#625D57] shrink-0">
                  <span className="uppercase tracking-wider">{ev.deviceType}</span>
                  <span>·</span>
                  <span>{new Date(ev.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#625D57]">
            Waiting for customer visits. Visit the storefront on mobile or desktop to see events stream here.
          </p>
        )}
      </div>
    </div>
  );
}
