import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { recordAnalyticsEvent } from "@/lib/analytics/store";
import { checkRateLimit } from "@/lib/security/rate-limit";

const collectSchema = z.object({
  event: z.string().min(1).max(64),
  path: z.string().min(1).max(240),
  visitorId: z.string().min(1).max(80),
  deviceType: z.enum(["mobile", "tablet", "desktop"]).default("desktop"),
  referrer: z.string().max(300).optional().default(""),
  itemSlug: z.string().max(120).optional(),
  params: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
    .optional()
    .default({}),
});

const BOT_UA_PATTERN = /bot|crawler|spider|headless|lighthouse|preview|curl|wget|python-requests/i;

function getCorsHeaders(req: NextRequest): Record<string, string> {
  const origin = req.headers.get("origin") || "";
  const allowedOrigin =
    /^https:\/\/([a-z0-9-]+\.)?github\.io$/i.test(origin) ||
    /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) ||
    /^http:\/\/localhost(:\d+)?$/i.test(origin)
      ? origin
      : "https://maxdailyeg.github.io";

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}

export async function POST(req: NextRequest) {
  const corsHeaders = getCorsHeaders(req);

  try {
    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_PATTERN.test(ua)) {
      return new NextResponse(null, { status: 204, headers: corsHeaders });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local";

    const rl = checkRateLimit(`analytics:${ip}`, 120, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limited" }, { status: 429, headers: corsHeaders });
    }

    // Parse raw text so cross-origin text/plain sendBeacon calls work without CORS preflight
    const rawText = await req.text().catch(() => "");
    let body: unknown = null;
    try {
      body = rawText ? JSON.parse(rawText) : null;
    } catch {
      body = null;
    }

    const parsed = collectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid analytics payload" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (parsed.data.path.startsWith("/admin")) {
      return new NextResponse(null, { status: 204, headers: corsHeaders });
    }

    await recordAnalyticsEvent({
      eventName: parsed.data.event,
      path: parsed.data.path,
      visitorId: parsed.data.visitorId,
      deviceType: parsed.data.deviceType,
      referrer: parsed.data.referrer,
      itemSlug: parsed.data.itemSlug,
      meta: parsed.data.params,
    });

    return NextResponse.json({ ok: true }, { status: 201, headers: corsHeaders });
  } catch {
    return NextResponse.json(
      { error: "Failed to record event" },
      { status: 500, headers: corsHeaders }
    );
  }
}
