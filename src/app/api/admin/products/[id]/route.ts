import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";
import { productInputSchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = productInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { options, ...rest } = parsed.data;
    const updated = await getRepository().updateProduct(id, {
      ...rest,
      ...(options
        ? {
            options: options.map((o, idx) => ({
              id: o.id || `${id}-opt-${idx + 1}`,
              productId: id,
              name: o.name,
              optionType: o.optionType,
              priceAdjustment: o.priceAdjustment ?? null,
              explicitPrice: o.explicitPrice ?? null,
              isRequired: o.isRequired,
              sortOrder: idx + 1,
            })),
          }
        : {}),
    });

    if (!updated) return NextResponse.json({ error: "Product not found" }, { status: 404 });
    revalidatePath("/");
    revalidatePath("/menu");
    revalidatePath(`/product/${updated.slug}`);
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed updating product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const ok = await getRepository().deleteProduct(id);
  if (!ok) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  revalidatePath("/");
  revalidatePath("/menu");
  return NextResponse.json({ ok: true });
}
