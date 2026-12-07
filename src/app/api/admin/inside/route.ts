import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";
import { insidePostInputSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = insidePostInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const created = await getRepository().createInsidePost(parsed.data);
    revalidatePath("/");
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed creating post" },
      { status: 500 }
    );
  }
}
