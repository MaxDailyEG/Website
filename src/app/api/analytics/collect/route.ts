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

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_PATTERN.test(ua)) {
      return new NextResponse(null, { status: 204 });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local";

    const rl = checkRateLimit(`analytics:${ip}`, 120, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limited" }, { status: 429 });
    }

    const body = await req.json().catch(() => null);
    const parsed = collectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid analytics payload" }, { status: 400 });
    }

    if (parsed.data.path.startsWith("/admin")) {
      return new NextResponse(null, { status: 204 });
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

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }
}
