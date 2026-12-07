import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";
import { productInputSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = productInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await getRepository().createProduct({
      ...d,
      secondaryPrice: d.secondaryPrice ?? null,
      options: d.options.map((o, idx) => ({
        id: o.id || `opt-${idx + 1}`,
        productId: "",
        name: o.name,
        optionType: o.optionType,
        priceAdjustment: o.priceAdjustment ?? null,
        explicitPrice: o.explicitPrice ?? null,
        isRequired: o.isRequired,
        sortOrder: idx + 1,
      })),
    });
    revalidatePath("/");
    revalidatePath("/menu");
    revalidatePath(`/product/${created.slug}`);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed creating product" },
      { status: 500 }
    );
  }
}
