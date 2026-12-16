"use client";

import React, { useEffect, useState } from "react";
import { Activity, ArrowRight, BarChart3, Database } from "lucide-react";
import type { StorefrontData } from "@/types/domain";
import { CafeIcon } from "@/components/icons/CafeIcon";

interface AdminOverviewTabProps {
  store: StorefrontData;
  onNavigateTab: (tab: "analytics" | "products" | "categories" | "inside" | "settings") => void;
}

interface OverviewAnalyticsSnapshot {
  activeNow: number;
  todayVisits: number;
  last7DaysVisits: number;
  uniqueVisitors: number;
  totalPageviews: number;
}

export function AdminOverviewTab({ store, onNavigateTab }: AdminOverviewTabProps) {
  const [analytics, setAnalytics] = useState<OverviewAnalyticsSnapshot | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/analytics", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (mounted && json) {
          setAnalytics({
            activeNow: json.activeNow ?? 0,
            todayVisits: json.todayVisits ?? 0,
            last7DaysVisits: json.last7DaysVisits ?? 0,
            uniqueVisitors: json.uniqueVisitors ?? 0,
            totalPageviews: json.totalPageviews ?? 0,
          });
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);
  const totalProducts = store.products.length;
  const activeProducts = store.products.filter((p) => p.availability === "available").length;
  const unavailableProducts = store.products.filter((p) => p.availability !== "available").length;
  const breakfastCatIds = new Set(
    store.categories.filter((c) => c.menuType === "breakfast").map((c) => c.id)
  );
  const breakfastProducts = store.products.filter((p) => breakfastCatIds.has(p.categoryId)).length;
  const drinksProducts = totalProducts - breakfastProducts;

  const stats = [
    { label: "Total Products", value: totalProducts, sub: `${activeProducts} active`, icon: "nav-menu" },
    { label: "Breakfast Plates", value: breakfastProducts, sub: "Bagels, Croissants & Salads", icon: "cat-bagels" },
    { label: "Drinks & Desserts", value: drinksProducts, sub: `${store.extras.length} cup extras`, icon: "cat-hot-drinks" },
    { label: "Unavailable / Hidden", value: unavailableProducts, sub: "Sold out or hidden", icon: "cat-cookies" },
    { label: "Menu Categories", value: store.categories.length, sub: `${store.categories.filter((c) => c.isActive).length} active`, icon: "cat-matcha" },
    { label: "Inside Max Daily", value: store.insidePosts.length, sub: `${store.insidePosts.filter((p) => p.isActive).length} published stories`, icon: "hotspot-brand-story" },
  ];

  return (
    <div className="space-y-6">
      {/* Storage Adapter Banner */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/40 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[#E2EBE5] text-[#163828] flex items-center justify-center">
            <Database className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#141312]">
              Active Persistence Engine:{" "}
              <span className="text-[#163828]">
                {store.storageAdapter === "supabase" ? "Supabase PostgreSQL + Storage" : "Local Server Store (Supabase Ready)"}
              </span>
            </p>
            <p className="text-xs text-[#625D57] mt-0.5">
              Every edit saves immediately and updates the live customer storefront.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab("settings")}
          className="min-h-10 px-4 rounded-full bg-[#141312] text-[#FAF6EE] text-xs font-semibold uppercase tracking-wider hover:bg-[#262422] transition cursor-pointer"
        >
          Brand & Contact Settings
        </button>
      </div>

      {/* Live Visitor Counter Snapshot */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#163828]/35 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#163828] text-[#FAF6EE] flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-[#D6B284]" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#163828] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#163828] animate-pulse" />
                LIVE VISITOR COUNTER · GA4 · CLARITY
              </p>
              <p className="text-xs text-[#625D57]">
                Real-time storefront traffic &amp; engagement overview
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("analytics")}
            className="min-h-9 px-3.5 rounded-full bg-[#163828] text-[#FAF6EE] text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 hover:bg-[#23503B] transition cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-[#D6B284]" />
            <span>Open Full Analytics</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#F5EFE2] border border-[#B5854B]/25 px-3.5 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#163828]">Active Now</p>
            <p className="font-editorial text-2xl font-bold text-[#141312] mt-0.5">
              {analytics ? analytics.activeNow : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5EFE2] border border-[#B5854B]/25 px-3.5 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#77583C]">Today Views</p>
            <p className="font-editorial text-2xl font-bold text-[#141312] mt-0.5">
              {analytics ? analytics.todayVisits : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5EFE2] border border-[#B5854B]/25 px-3.5 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#77583C]">Last 7 Days</p>
            <p className="font-editorial text-2xl font-bold text-[#141312] mt-0.5">
              {analytics ? analytics.last7DaysVisits : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[#F5EFE2] border border-[#B5854B]/25 px-3.5 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#77583C]">Unique Visitors</p>
            <p className="font-editorial text-2xl font-bold text-[#141312] mt-0.5">
              {analytics ? analytics.uniqueVisitors : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
        {stats.map((st) => (
          <div
            key={st.label}
            className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-4 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#77583C]">
                {st.label}
              </span>
              <CafeIcon slug={st.icon} size={20} />
            </div>
            <p className="mt-2 font-editorial text-3xl font-bold text-[#141312]">{st.value}</p>
            <p className="mt-0.5 text-xs text-[#625D57]">{st.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigateTab("products")}
          className="min-h-14 px-4 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/40 hover:border-[#141312] flex items-center justify-between text-left transition cursor-pointer"
        >
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#141312]">
            Manage All 73+ Products
          </span>
          <ArrowRight className="w-4 h-4 text-[#77583C]" />
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab("inside")}
          className="min-h-14 px-4 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/40 hover:border-[#141312] flex items-center justify-between text-left transition cursor-pointer"
        >
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#141312]">
            Inside Max Daily News & Photos
          </span>
          <ArrowRight className="w-4 h-4 text-[#77583C]" />
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab("categories")}
          className="min-h-14 px-4 rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/40 hover:border-[#141312] flex items-center justify-between text-left transition cursor-pointer"
        >
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#141312]">
            Categories & Cup Extras
          </span>
          <ArrowRight className="w-4 h-4 text-[#77583C]" />
        </button>
      </div>

      {/* Recent Content Activity Log */}
      <div className="rounded-2xl bg-[#FAF6EE] border border-[#B5854B]/35 p-5">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-[#77583C] mb-3">
          Recent Content Changes
        </h2>
        <div className="divide-y divide-[#D4CFC7]/50 max-h-64 overflow-y-auto">
          {store.activityLogs.slice(0, 12).map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-semibold text-[#141312]">{log.action}:</span>{" "}
                <span className="text-[#4B4743]">{log.entityName}</span>
              </div>
              <span className="text-[11px] text-[#625D57] shrink-0">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
