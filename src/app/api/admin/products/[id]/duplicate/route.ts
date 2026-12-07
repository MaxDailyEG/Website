import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminRequest } from "@/lib/auth/session";
import { getRepository } from "@/lib/database/repository";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminRequest(req);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const copy = await getRepository().duplicateProduct(id);
  if (!copy) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  revalidatePath("/menu");
  return NextResponse.json(copy, { status: 201 });
}
