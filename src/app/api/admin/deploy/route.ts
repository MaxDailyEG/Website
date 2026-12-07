import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminRequest } from "@/lib/auth/session";
import {
  getPublicDeployConfig,
  publishAdminChangesToGithub,
  saveDeployConfig,
} from "@/lib/deploy/github-publisher";

const deployConfigSchema = z.object({
  repoUrl: z.string().trim().min(1).max(300).optional(),
  branch: z.string().trim().min(1).max(80).optional(),
  liveSiteUrl: z.string().trim().min(1).max(300).optional(),
  authMode: z.enum(["token", "ssh_key"]).optional(),
  githubToken: z.string().trim().max(300).optional(),
  sshPrivateKey: z.string().trim().max(12000).optional(),
});

export async function GET(req: NextRequest) {
  const admin = await requireAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(getPublicDeployConfig());
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdminRequest(request);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = deployConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid deploy configuration" },
        { status: 400 }
      );
    }
    const updated = saveDeployConfig(parsed.data);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed saving deploy configuration" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await publishAdminChangesToGithub();
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed publishing to GitHub";
    // Sanitize any accidental token echo from git error messages
    const safeMessage = message.replace(/x-access-token:[^@]+@/g, "x-access-token:***@");
    return NextResponse.json({ error: safeMessage }, { status: 400 });
  }
}
