"use client";

export type AnalyticsEventName =
  | "page_view"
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
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    __maxDailyEvents?: Array<{
      event: AnalyticsEventName;
      params?: Record<string, string | number | boolean>;
      at: string;
    }>;
  }
}

const VISITOR_KEY = "max_daily_visitor_id_v1";
const FALLBACK_REMOTE_COLLECT_URL =
  "https://website-three-neon-47.vercel.app/api/analytics/collect";

export function getAnonymousVisitorId(): string {
  if (typeof window === "undefined") return "server";
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return `anon-${Date.now().toString(36)}`;
  }
}

function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 640) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

function getCollectEndpoint(): string {
  if (process.env.NEXT_PUBLIC_GITHUB_PAGES === "true") {
    return process.env.NEXT_PUBLIC_ANALYTICS_COLLECT_URL || FALLBACK_REMOTE_COLLECT_URL;
  }
  return "/api/analytics/collect";
}

function dispatchBeacon(
  event: AnalyticsEventName,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;

  const endpoint = getCollectEndpoint();
  const payload = JSON.stringify({
    event,
    path: window.location.pathname || "/",
    visitorId: getAnonymousVisitorId(),
    deviceType: getDeviceType(),
    referrer: document.referrer || "",
    itemSlug: typeof params?.slug === "string" ? params.slug : undefined,
    params: params || {},
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      // text/plain avoids CORS preflight on cross-origin GitHub Pages -> Vercel beacons
      const blob = new Blob([payload], { type: "text/plain;charset=UTF-8" });
      navigator.sendBeacon(endpoint, blob);
    } else {
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: payload,
        keepalive: true,
        mode: "cors",
      }).catch(() => undefined);
    }
  } catch {
    // Silent guard
  }
}

/**
 * Privacy-conscious multi-platform event dispatcher.
 * Forwards to GA4, Microsoft Clarity, and our fast built-in Admin Analytics beacon
 * (works from both Vercel and cross-origin GitHub Pages).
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
    if (typeof window.clarity === "function") {
      window.clarity("event", event);
    }
    dispatchBeacon(event, params);
  } catch {
    // Silent guard in restricted storage/privacy environments
  }
}
