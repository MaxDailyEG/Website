import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";
import { checkRateLimit } from "@/lib/security/rate-limit";

const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = checkRateLimit(`upload:${session.email}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Upload rate limit reached. Try again shortly." }, { status: 429 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing image file in form data." }, { status: 400 });
    }

    if (!ALLOWED_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file format. Upload JPEG, PNG, WebP, AVIF, or SVG." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image file must be between 1 byte and 10 MB." },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());

    // Keep vector SVGs clean and safe; convert all raster uploads automatically to ultra-fast WebP!
    if (file.type === "image/svg+xml") {
      const text = rawBuffer.toString("utf8").toLowerCase();
      if (text.includes("<script") || text.includes("onload=") || text.includes("javascript:")) {
        return NextResponse.json({ error: "Unsafe SVG content rejected." }, { status: 400 });
      }
      const url = await getRepository().uploadMedia(file.name, rawBuffer, "image/svg+xml");
      return NextResponse.json({ url, size: rawBuffer.length, mimeType: "image/svg+xml" }, { status: 201 });
    }

    const webpBuffer = await sharp(rawBuffer)
      .rotate()
      .resize({ width: 1000, height: 1000, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80, alphaQuality: 86, effort: 6 })
      .toBuffer();

    const baseName = file.name.replace(/\.[^.]+$/, "") || "asset";
    const webpFileName = `${baseName}.webp`;
    const url = await getRepository().uploadMedia(webpFileName, webpBuffer, "image/webp");
    return NextResponse.json({ url, size: webpBuffer.length, mimeType: "image/webp" }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
