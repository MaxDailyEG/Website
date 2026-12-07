import { NextResponse, type NextRequest } from "next/server";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = await requireAdminRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await getRepository().getAdminStore();
  return NextResponse.json(store);
}
