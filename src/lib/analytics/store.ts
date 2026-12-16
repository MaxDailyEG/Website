import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/database/supabase-adapter";

export type DeviceType = "mobile" | "tablet" | "desktop";

export interface AnalyticsEventRecord {
  id: string;
  eventName: string;
  path: string;
  visitorId: string;
  deviceType: DeviceType;
  referrer: string;
  itemSlug?: string;
  meta: Record<string, string | number | boolean>;
  createdAt: string;
}

export interface AnalyticsSummary {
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
  topProducts: Array<{ slug: string; count: number }>;
  topConversions: Array<{ label: string; count: number }>;
  recentEvents: Array<{
    id: string;
    eventName: string;
    path: string;
    deviceType: DeviceType;
    itemSlug?: string;
    createdAt: string;
  }>;
  generatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ANALYTICS_FILE = path.join(DATA_DIR, "analytics.json");
const MAX_LOCAL_EVENTS = 10_000;

let writeQueue: Promise<void> = Promise.resolve();

function getSupabaseServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

async function readLocalEvents(): Promise<AnalyticsEventRecord[]> {
  try {
    const raw = await fs.readFile(ANALYTICS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalyticsEventRecord[]) : [];
  } catch {
    return [];
  }
}

async function appendLocalEvent(record: AnalyticsEventRecord): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const existing = await readLocalEvents();
    existing.push(record);
    const trimmed =
      existing.length > MAX_LOCAL_EVENTS
        ? existing.slice(existing.length - MAX_LOCAL_EVENTS)
        : existing;
    const tmpPath = `${ANALYTICS_FILE}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(trimmed), "utf8");
    await fs.rename(tmpPath, ANALYTICS_FILE);
  });
  await writeQueue;
}

export async function recordAnalyticsEvent(input: {
  eventName: string;
  path: string;
  visitorId: string;
  deviceType: DeviceType;
  referrer?: string;
  itemSlug?: string;
  meta?: Record<string, string | number | boolean>;
}): Promise<void> {
  const record: AnalyticsEventRecord = {
    id: crypto.randomUUID(),
    eventName: input.eventName.slice(0, 64),
    path: input.path.slice(0, 240) || "/",
    visitorId: input.visitorId.slice(0, 80),
    deviceType: input.deviceType,
    referrer: (input.referrer || "").slice(0, 300),
    itemSlug: input.itemSlug ? input.itemSlug.slice(0, 120) : undefined,
    meta: input.meta || {},
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    try {
      const sb = getSupabaseServiceClient();
      const { error } = await sb.from("analytics_events").insert({
        id: record.id,
        event_name: record.eventName,
        path: record.path,
        visitor_id: record.visitorId,
        device_type: record.deviceType,
        referrer: record.referrer,
        item_slug: record.itemSlug ?? null,
        meta: record.meta,
        created_at: record.createdAt,
      });
      if (!error) return;
      // Fall back silently if table not yet migrated in Supabase
    } catch {
      // Ignore network/table errors on fire-and-forget beacon
    }
    return;
  }

  await appendLocalEvent(record);
}

function formatDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDayLabel(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function conversionLabel(ev: AnalyticsEventRecord): string | null {
  switch (ev.eventName) {
    case "social_link_clicked": {
      const platform = typeof ev.meta?.platform === "string" ? ev.meta.platform : "Social";
      return `Social · ${platform.charAt(0).toUpperCase()}${platform.slice(1)}`;
    }
    case "google_maps_clicked":
      return "Google Maps Directions";
    case "contact_action_clicked": {
      const channel = typeof ev.meta?.channel === "string" ? ev.meta.channel : "Contact";
      return `Contact · ${channel.charAt(0).toUpperCase()}${channel.slice(1)}`;
    }
    case "social_hub_opened":
      return "Social Hub Opened";
    case "breakfast_selected":
      return "Breakfast Menu Opened";
    case "drinks_selected":
      return "Drinks Menu Opened";
    default:
      return null;
  }
}

function aggregateEvents(
  events: AnalyticsEventRecord[],
  storageAdapter: "supabase" | "local",
  tableReady: boolean
): AnalyticsSummary {
  const now = new Date();
  const nowMs = now.getTime();
  const fiveMinAgoMs = nowMs - 5 * 60 * 1000;
  const todayKey = formatDayKey(now);

  // Build last 7 calendar days window (oldest -> newest)
  const dayKeys: string[] = [];
  const dayBuckets = new Map<
    string,
    { label: string; visits: number; visitors: Set<string> }
  >();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = formatDayKey(d);
    dayKeys.push(key);
    dayBuckets.set(key, {
      label: formatDayLabel(d),
      visits: 0,
      visitors: new Set<string>(),
    });
  }

  let totalPageviews = 0;
  let todayVisits = 0;
  let last7DaysVisits = 0;
  const allVisitors = new Set<string>();
  const activeVisitors = new Set<string>();
  const deviceBreakdown = { mobile: 0, tablet: 0, desktop: 0 };
  const pageCounts = new Map<string, number>();
  const productCounts = new Map<string, number>();
  const conversionCounts = new Map<string, number>();

  for (const ev of events) {
    const ts = Date.parse(ev.createdAt);
    if (!Number.isNaN(ts) && ts >= fiveMinAgoMs) {
      activeVisitors.add(ev.visitorId);
    }
    allVisitors.add(ev.visitorId);

    if (ev.eventName === "page_view") {
      totalPageviews += 1;
      deviceBreakdown[ev.deviceType] = (deviceBreakdown[ev.deviceType] || 0) + 1;
      pageCounts.set(ev.path, (pageCounts.get(ev.path) || 0) + 1);

      if (!Number.isNaN(ts)) {
        const key = formatDayKey(new Date(ts));
        if (key === todayKey) todayVisits += 1;
        const bucket = dayBuckets.get(key);
        if (bucket) {
          bucket.visits += 1;
          bucket.visitors.add(ev.visitorId);
          last7DaysVisits += 1;
        }
      }
    }

    if (ev.eventName === "product_viewed") {
      const slug =
        ev.itemSlug ||
        (typeof ev.meta?.slug === "string" ? ev.meta.slug : undefined) ||
        (typeof ev.meta?.name === "string" ? ev.meta.name : undefined);
      if (slug) {
        productCounts.set(slug, (productCounts.get(slug) || 0) + 1);
      }
    }

    const conv = conversionLabel(ev);
    if (conv) {
      conversionCounts.set(conv, (conversionCounts.get(conv) || 0) + 1);
    }
  }

  const dailySeries = dayKeys.map((date) => {
    const bucket = dayBuckets.get(date)!;
    return {
      date,
      label: bucket.label,
      visits: bucket.visits,
      uniqueVisitors: bucket.visitors.size,
    };
  });

  const topPages = Array.from(pageCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([p, count]) => ({ path: p, count }));

  const topProducts = Array.from(productCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([slug, count]) => ({ slug, count }));

  const topConversions = Array.from(conversionCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label, count]) => ({ label, count }));

  const recentEvents = [...events]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 15)
    .map((ev) => ({
      id: ev.id,
      eventName: ev.eventName,
      path: ev.path,
      deviceType: ev.deviceType,
      itemSlug: ev.itemSlug,
      createdAt: ev.createdAt,
    }));

  return {
    storageAdapter,
    tableReady,
    totalPageviews,
    uniqueVisitors: allVisitors.size,
    todayVisits,
    last7DaysVisits,
    activeNow: activeVisitors.size,
    deviceBreakdown,
    dailySeries,
    topPages,
    topProducts,
    topConversions,
    recentEvents,
    generatedAt: now.toISOString(),
  };
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  if (isSupabaseConfigured()) {
    try {
      const sb = getSupabaseServiceClient();
      const { data, error } = await sb
        .from("analytics_events")
        .select("id, event_name, path, visitor_id, device_type, referrer, item_slug, meta, created_at")
        .order("created_at", { ascending: false })
        .limit(10000);

      if (error) {
        return aggregateEvents([], "supabase", false);
      }

      const records: AnalyticsEventRecord[] = (data || []).map((row) => ({
        id: String(row.id),
        eventName: String(row.event_name),
        path: String(row.path || "/"),
        visitorId: String(row.visitor_id || "anon"),
        deviceType:
          row.device_type === "mobile" || row.device_type === "tablet"
            ? row.device_type
            : "desktop",
        referrer: String(row.referrer || ""),
        itemSlug: row.item_slug ? String(row.item_slug) : undefined,
        meta:
          row.meta && typeof row.meta === "object"
            ? (row.meta as Record<string, string | number | boolean>)
            : {},
        createdAt: String(row.created_at),
      }));

      return aggregateEvents(records, "supabase", true);
    } catch {
      return aggregateEvents([], "supabase", false);
    }
  }

  const localEvents = await readLocalEvents();
  return aggregateEvents(localEvents, "local", true);
}
