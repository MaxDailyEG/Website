"use client";

type AnalyticsEventName =
  | "homepage_visit"
  | "intro_skipped"
  | "intro_completed"
  | "inside_post_viewed"
  | "menu_opened"
  | "breakfast_selected"
  | "drinks_selected"
  | "category_selected"
  | "product_viewed"
  | "social_hub_opened"
  | "social_link_clicked"
  | "google_maps_clicked"
  | "contact_action_clicked"
  | "navigation_clicked";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    __maxDailyEvents?: Array<{
      event: AnalyticsEventName;
      params?: Record<string, string | number | boolean>;
      at: string;
    }>;
  }
}

/**
 * Privacy-conscious event dispatcher.
 * Collects zero personal data; forwards to GA4 only when configured by admin.
 */
export function trackEvent(
  event: AnalyticsEventName,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined") return;
  try {
    window.__maxDailyEvents = window.__maxDailyEvents || [];
    window.__maxDailyEvents.push({
      event,
      params,
      at: new Date().toISOString(),
    });
    if (window.__maxDailyEvents.length > 100) {
      window.__maxDailyEvents.shift();
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", event, params ?? {});
    }
  } catch {
    // Silent guard in restricted storage/privacy environments
  }
}
