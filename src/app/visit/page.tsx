import React from "react";
import type { Metadata } from "next";
import { getRepository } from "@/lib/database/repository";
import { VisitExperience } from "@/components/visit/VisitExperience";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Visit & Contact",
  description:
    "Plan your visit to MAX DAILY Specialty Coffee & Artisan Bakery — directions, opening hours, social links, and contact details.",
  alternates: {
    canonical: "/visit",
  },
};

export default async function VisitPage() {
  const data = await getRepository().getPublicStorefront();
  const { settings } = data;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  // Emit LocalBusiness / CafeOrCoffeeShop JSON-LD strictly when business info is verified
  const jsonLd = settings.businessInfoVerified
    ? {
        "@context": "https://schema.org",
        "@type": "CafeOrCoffeeShop",
        name: settings.brandName,
        url: siteUrl,
        image: `${siteUrl}/images/cafe/cafe-main-interior.webp`,
        servesCuisine: ["Specialty Coffee", "Artisan Bakery", "Breakfast", "Desserts"],
        priceRange: "$$",
        ...(settings.phone ? { telephone: settings.phone } : {}),
        ...(settings.addressLine1
          ? {
              address: {
                "@type": "PostalAddress",
                streetAddress: settings.addressLine1,
                addressLocality: settings.addressLine2 || undefined,
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <VisitExperience data={data} />
    </>
  );
}
