import { NextResponse } from "next/server";
import { getRepository } from "@/lib/database/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getRepository().getPublicStorefront();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed loading storefront" },
      { status: 500 }
    );
  }
}
