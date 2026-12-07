"use client";

import React from "react";
import { ArrowRight, Database } from "lucide-react";
import type { StorefrontData } from "@/types/domain";
import { CafeIcon } from "@/components/icons/CafeIcon";

interface AdminOverviewTabProps {
  store: StorefrontData;
  onNavigateTab: (tab: "products" | "categories" | "inside" | "settings") => void;
}

export function AdminOverviewTab({ store, onNavigateTab }: AdminOverviewTabProps) {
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
