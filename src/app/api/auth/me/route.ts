import { NextResponse, type NextRequest } from "next/server";
import { requireAdminRequest } from "@/lib/auth/session";

export async function GET(req: NextRequest) {
  const session = await requireAdminRequest(req);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email: session.email });
}
