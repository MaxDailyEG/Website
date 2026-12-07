import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";
import { categoryInputSchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = categoryInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }
  const updated = await getRepository().updateCategory(id, parsed.data);
  if (!updated) return NextResponse.json({ error: "Category not found" }, { status: 404 });
  revalidatePath("/");
  revalidatePath("/menu");
  return NextResponse.json(updated);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const res = await getRepository().deleteCategory(id);
  if (!res.deleted) {
    return NextResponse.json({ error: res.reason || "Cannot delete category" }, { status: 400 });
  }
  revalidatePath("/");
  revalidatePath("/menu");
  return NextResponse.json({ ok: true });
}
