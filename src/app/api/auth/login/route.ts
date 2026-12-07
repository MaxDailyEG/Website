import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getSessionCookieOptions,
} from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { loginSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit(`login:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  let authenticatedEmail: string | null = null;

  // 1) Check Supabase Auth when public Supabase URL + anon key are configured
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    const sb = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { auth: { persistSession: false } }
    );
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (!error && data.user?.email) {
      authenticatedEmail = data.user.email;
    }
  }

  // 2) Local Admin Credential Check (fallback / local mode)
  if (!authenticatedEmail) {
    const expectedEmail = (process.env.ADMIN_EMAIL || "admin@maxdaily.cafe").trim().toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || "MaxDaily2026!";
    if (email.toLowerCase() === expectedEmail && password === expectedPassword) {
      authenticatedEmail = expectedEmail;
    }
  }

  if (!authenticatedEmail) {
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }

  const token = await createAdminSessionToken(authenticatedEmail);
  const res = NextResponse.json({ ok: true, email: authenticatedEmail });
  res.cookies.set(ADMIN_COOKIE_NAME, token, getSessionCookieOptions());
  revalidatePath("/admin");
  return res;
}
