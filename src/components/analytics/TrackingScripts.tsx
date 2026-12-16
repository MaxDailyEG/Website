"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import type { WebsiteSettings } from "@/types/domain";
import { trackEvent } from "@/lib/analytics/tracker";

interface TrackingScriptsProps {
  settings: WebsiteSettings;
}

const DEFAULT_GA4_ID = "G-WXSJDV5WPH";
const DEFAULT_GTM_ID = "GTM-NNDCGK9M";
const DEFAULT_CLARITY_ID = "ztz9jwouoy";

export function TrackingScripts({ settings }: TrackingScriptsProps) {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  const ga4Id = (
    settings.ga4MeasurementId ||
    process.env.NEXT_PUBLIC_GA4_ID ||
    DEFAULT_GA4_ID
  ).trim();
  const gtmId = (
    settings.gtmContainerId ||
    process.env.NEXT_PUBLIC_GTM_ID ||
    DEFAULT_GTM_ID
  ).trim();
  const clarityId = (
    settings.clarityProjectId ||
    process.env.NEXT_PUBLIC_CLARITY_ID ||
    DEFAULT_CLARITY_ID
  ).trim();

  // Track every customer route navigation cleanly (never runs on /admin)
  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    trackEvent("page_view", { page_path: pathname });
    if (typeof window !== "undefined" && typeof window.gtag === "function" && ga4Id) {
      window.gtag("config", ga4Id, { page_path: pathname, anonymize_ip: true });
    }
  }, [pathname, ga4Id]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* Google Tag Manager (GTM-NNDCGK9M) */}
      {gtmId ? (
        <Script
          id="gtm-loader"
          src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`}
          strategy="afterInteractive"
        />
      ) : null}

      {/* Google Analytics 4 (G-WXSJDV5WPH) */}
      {ga4Id ? (
        <>
          <Script
            id="ga4-loader"
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-config" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${ga4Id.replace(/'/g, "")}', { anonymize_ip: true });`}
          </Script>
        </>
      ) : null}

      {/* Microsoft Clarity (ztz9jwouoy) */}
      {clarityId ? (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
            c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
            t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
            y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
          })(window, document, "clarity", "script", "${clarityId.replace(/"/g, "")}");`}
        </Script>
      ) : null}
    </>
  );
}
