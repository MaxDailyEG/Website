import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";
import { panelInputSchema } from "@/lib/validation/schemas";

export async function PATCH(req: NextRequest) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = panelInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const updated = await getRepository().updatePanel({
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  });
  revalidatePath("/");
  return NextResponse.json(updated);
}
