import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, IBM_Plex_Mono, Montserrat } from "next/font/google";
import Script from "next/script";
import { assetUrl } from "@/lib/assets";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "MAX DAILY — Specialty Coffee · Artisan Bakery",
    template: "%s | MAX DAILY",
  },
  description:
    "But First, Max Daily. Explore freshly prepared breakfast bagels, croissants, 100% Arabica specialty coffee, ceremonial matcha, artisan desserts, and latest café stories.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "MAX DAILY — Specialty Coffee · Artisan Bakery",
    description:
      "Freshly prepared breakfast plates, 100% Arabica specialty coffee, ceremonial matcha, interactive tasting menu, and Inside Max Daily stories.",
    url: siteUrl,
    siteName: "MAX DAILY",
    type: "website",
    images: [
      {
        url: "/images/cafe/cafe-main-interior.webp",
        width: 1200,
        height: 630,
        alt: "MAX DAILY Specialty Coffee & Artisan Bakery Interior",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MAX DAILY — Specialty Coffee · Artisan Bakery",
    description: "But First, Max Daily. Specialty coffee, artisan bakery & interactive editorial menu.",
    images: ["/images/cafe/cafe-main-interior.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5EFE2",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const ga4Id = process.env.NEXT_PUBLIC_GA4_ID?.trim();

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${montserrat.variable} ${ibmPlexMono.variable}`}
    >
      <body
        style={
          {
            "--paper-texture-url": `url("${assetUrl("/branding/paper-texture.webp")}")`,
          } as React.CSSProperties
        }
        className="antialiased selection:bg-[#B5854B]/25 selection:text-[#141312]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#141312] focus:text-[#FAF6EE] focus:text-xs focus:font-semibold"
        >
          Skip to content
        </a>
        {children}

        {ga4Id ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${ga4Id}', { anonymize_ip: true });`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
