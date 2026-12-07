import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getRepository } from "@/lib/database/repository";
import { CustomerShell } from "@/components/common/CustomerShell";
import { ProductDetailContent } from "@/components/products/ProductDetailContent";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const data = await getRepository().getPublicStorefront();
  return data.products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getRepository().getPublicStorefront();
  const product = data.products.find((p) => p.slug === slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: `${product.name} (${product.price} ${product.currency})`,
    description:
      product.description ||
      product.subtitleNote ||
      `${product.name} freshly prepared at MAX DAILY Specialty Coffee & Artisan Bakery.`,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} | MAX DAILY`,
      description:
        product.description ||
        product.subtitleNote ||
        `${product.name} — ${product.price} ${product.currency}`,
      images: product.imageUrl ? [{ url: product.imageUrl }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getRepository().getPublicStorefront();
  const product = data.products.find((p) => p.slug === slug);
  if (!product) notFound();

  const category = data.categories.find((c) => c.id === product.categoryId);
  const related = data.products.filter(
    (p) => p.categoryId === product.categoryId && p.id !== product.id && p.availability === "available"
  );

  const backHref = category ? `/menu?section=${category.menuType}` : "/menu";

  return (
    <CustomerShell settings={data.settings}>
      <div className="max-w-2xl mx-auto px-4 pt-5 pb-10">
        <div className="mb-4">
          <Link
            href={backHref}
            className="inline-flex min-h-11 px-4 rounded-full bg-[#FAF6EE] border border-[#B5854B]/40 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#141312] hover:bg-[#E9DFCE] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to {category?.menuType === "breakfast" ? "Breakfast" : "Menu"}</span>
          </Link>
        </div>

        <div className="rounded-[28px] bg-[#FAF6EE] border border-[#B5854B]/45 p-5 sm:p-7 shadow-[var(--shadow-pedestal)]">
          <ProductDetailContent
            product={product}
            category={category}
            extras={data.extras}
            relatedProducts={related}
            breakfastFooterNote={data.settings.breakfastFooterNote}
          />
        </div>
      </div>
    </CustomerShell>
  );
}
