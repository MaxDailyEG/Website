import { NextResponse } from "next/server";
import { getRepository } from "@/lib/database/repository";

let cached: { at: number; payload: Record<string, unknown> } | null = null;
const TTL_MS = 15 * 60 * 1000;

/**
 * Official server-side Google Places API v1 proxy.
 * Never exposes API keys to the frontend and never fabricates review ratings.
 */
export async function GET() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const store = await getRepository().getPublicStorefront();
  const placeId = (store.settings.googlePlaceId || process.env.GOOGLE_PLACE_ID || "").trim();

  if (!apiKey || !placeId) {
    return NextResponse.json({
      configured: false,
      note: "Set GOOGLE_PLACES_API_KEY in .env.local and Google Place ID in Admin Settings for live ratings.",
    });
  }

  if (cached && Date.now() - cached.at < TTL_MS) {
    return NextResponse.json(cached.payload);
  }

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri",
      },
      next: { revalidate: 900 },
    });

    if (!res.ok) {
      return NextResponse.json({ configured: false });
    }

    const data = (await res.json()) as {
      rating?: number;
      userRatingCount?: number;
      googleMapsUri?: string;
    };

    const payload = {
      configured: typeof data.rating === "number",
      rating: data.rating,
      userRatingCount: data.userRatingCount,
      googleMapsUri: data.googleMapsUri,
    };
    cached = { at: Date.now(), payload };
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ configured: false });
  }
}
