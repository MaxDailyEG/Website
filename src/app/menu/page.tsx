import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getRepository } from "@/lib/database/repository";
import { MenuExperience } from "@/components/menu/MenuExperience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Menu — Breakfast, Specialty Coffee & Matcha",
  description:
    "Explore MAX DAILY's freshly prepared breakfast bagels, sourdough plates, croissants, 100% Arabica espresso, V60 pour over, ceremonial matcha, refreshers, and desserts.",
  alternates: {
    canonical: "/menu",
  },
};

export default async function MenuPage() {
  const data = await getRepository().getPublicStorefront();
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-[#77583C]">Loading menu...</div>}>
      <MenuExperience data={data} />
    </Suspense>
  );
}
